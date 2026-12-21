import { mkdir, rename, rm } from "node:fs/promises"
import { join, resolve } from "node:path"
import { Effect } from "effect"
import type { Tests } from "./config.ts"
import type { TestRun } from "./context.ts"
import type { RunIdentity } from "./outcome.ts"
import { docker, dockerTail, LABEL, RUNTIME, SandboxError, type Streamed } from "./sandbox.ts"
import type { Sha } from "./schema.ts"

export const SETUP_MS = 240_000
export const TAIL_BYTES = 8 * 1024
export const SETUP_COMMAND = "uv sync --frozen"
export const NOTES = [
  "Comb ran this command on the PR head without network, with dependencies from the default branch.",
  "Dependency changes in the PR were not installed.",
]

export type Docker = {
  readonly run: (args: ReadonlyArray<string>, deadlineMs: number) => Effect.Effect<Streamed, SandboxError>
  readonly remove: (name: string) => Effect.Effect<void>
}

export const hostDocker: Docker = {
  run: (args, deadlineMs) => dockerTail(args, deadlineMs, TAIL_BYTES),
  remove: (name) => docker(["rm", "--force", name], 30_000).pipe(Effect.ignore),
}

export type TestsInput = {
  readonly repoDir: string
  readonly dir: string
  readonly config: Tests
  readonly run: Pick<RunIdentity, "run_id" | "run_attempt">
  readonly trustedSha: Sha
  readonly headSha: Sha
}

const user = `${process.getuid?.() ?? 1000}:${process.getgid?.() ?? 1000}`

const common = (name: string) => [
  "run", "--rm",
  "--name", name,
  "--label", `${LABEL}=1`,
  "--cap-drop", "ALL",
  "--security-opt", "no-new-privileges",
  "--user", user,
  "--env", "HOME=/tmp",
]

const work = (dir: string, image: string, command: string) => [
  "--mount", `type=bind,src=${resolve(dir)},dst=/work`,
  "-w", "/work",
  "--entrypoint", "sh",
  image, "-c", `exec 2>&1; ${command}`,
]

export const setupArgs = (name: string, dir: string, image: string): ReadonlyArray<string> => [
  ...common(name),
  "--runtime", "runc",
  "--network", "bridge",
  "--env", "UV_CACHE_DIR=/tmp/uv-cache",
  "--env", "UV_PYTHON_DOWNLOADS=never",
  "--tmpfs", "/tmp:rw,exec,size=1g",
  ...work(dir, image, SETUP_COMMAND),
]

export const testArgs = (name: string, dir: string, image: string, command: string): ReadonlyArray<string> => [
  ...common(name),
  "--runtime", RUNTIME,
  "--network", "none",
  "--read-only",
  "--tmpfs", "/tmp:rw,exec,size=256m",
  "--pids-limit", "128",
  "--memory", "1g",
  "--memory-swap", "1g",
  ...work(dir, image, command),
]

export const tailText = (bytes: Uint8Array) => {
  let start = 0
  while (start < Math.min(3, bytes.length) && (bytes[start]! & 0xc0) === 0x80) start++
  return new TextDecoder().decode(bytes.subarray(start))
}

const fail = (detail: string) => (error: unknown) =>
  new SandboxError({ reason: "runtime_unavailable", detail: `${detail}: ${error instanceof Error ? error.message : String(error)}` })

const extract = (repoDir: string, sha: Sha, target: string) =>
  Effect.tryPromise({
    try: async (signal) => {
      await mkdir(target)
      const archive = Bun.spawn(["git", "-C", repoDir, "archive", "--format=tar", sha], { signal, stdout: "pipe", stderr: "pipe" })
      const tar = Bun.spawn(["tar", "-x", "-f", "-", "-C", target], { signal, stdin: archive.stdout, stdout: "ignore", stderr: "pipe" })
      const [gitError, tarError, gitCode, tarCode] = await Promise.all([
        new Response(archive.stderr).text(),
        new Response(tar.stderr).text(),
        archive.exited,
        tar.exited,
      ])
      if (gitCode !== 0) throw new Error(`git archive: ${gitError.slice(0, 300)}`)
      if (tarCode !== 0) throw new Error(tarError.slice(0, 300))
    },
    catch: fail(`cannot extract ${sha}`),
  })

const moveVenv = (from: string, to: string) =>
  Effect.tryPromise({
    try: async () => {
      await rm(join(to, ".venv"), { recursive: true, force: true })
      await rename(join(from, ".venv"), join(to, ".venv"))
      await rm(from, { recursive: true, force: true })
    },
    catch: fail("cannot move the trusted .venv to the PR head"),
  })

const ran = (status: TestRun["status"]) => status === "passed" || status === "failed" || status === "timeout"

export const runTests = (input: TestsInput, host: Docker = hostDocker): Effect.Effect<TestRun> => {
  const trusted = join(input.dir, "trusted")
  const head = join(input.dir, "head")
  const suffix = `${input.run.run_id}-${input.run.run_attempt}`
  const started = Date.now()
  const done = (status: TestRun["status"], tail: Uint8Array, exitCode?: number, note?: string): TestRun => ({
    command: input.config.run,
    status,
    ...(exitCode === undefined ? {} : { exit_code: exitCode }),
    duration_ms: Date.now() - started,
    output_tail: tailText(tail),
    notes: [...(ran(status) ? NOTES : []), ...(note === undefined ? [] : [note])],
  })
  const container = (name: string, args: ReadonlyArray<string>, deadlineMs: number) =>
    Effect.acquireUseRelease(Effect.succeed(name), () => host.run(args, deadlineMs), host.remove)
  const unavailable = (ran: Streamed) => !ran.timedOut && ran.code === 125

  return Effect.gen(function* () {
    yield* Effect.tryPromise({ try: () => mkdir(input.dir, { recursive: true }), catch: fail(`cannot create ${input.dir}`) })
    yield* extract(input.repoDir, input.trustedSha, trusted)
    const setupName = `prq-tests-setup-${suffix}`
    const setup = yield* container(setupName, setupArgs(setupName, trusted, input.config.image), SETUP_MS)
    if (unavailable(setup)) return done("unavailable", setup.tail, setup.code)
    if (setup.timedOut) return done("setup_failed", setup.tail, undefined, `${SETUP_COMMAND} passed its ${SETUP_MS / 1000} s deadline.`)
    if (setup.code !== 0) return done("setup_failed", setup.tail, setup.code, `${SETUP_COMMAND} failed.`)
    yield* extract(input.repoDir, input.headSha, head)
    yield* moveVenv(trusted, head)
    const name = `prq-tests-run-${suffix}`
    const ran = yield* container(name, testArgs(name, head, input.config.image, input.config.run), input.config.timeout_seconds * 1000)
    if (unavailable(ran)) return done("unavailable", ran.tail, ran.code)
    if (ran.timedOut) return done("timeout", ran.tail, undefined, `The command passed its ${input.config.timeout_seconds} s deadline.`)
    return done(ran.code === 0 ? "passed" : "failed", ran.tail, ran.code)
  }).pipe(
    Effect.catch((error) => Effect.succeed(done("unavailable", new Uint8Array(0), undefined, error.detail))),
    Effect.ensuring(Effect.promise(() => Promise.allSettled([trusted, head].map((dir) => rm(dir, { recursive: true, force: true }))))),
  )
}
