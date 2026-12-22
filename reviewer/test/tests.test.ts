import { afterAll, beforeAll, expect, test } from "bun:test"
import { mkdir, mkdtemp, readdir, rm, stat, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect, Fiber, Schema } from "effect"
import { syntheticReport } from "../acceptance/hosted-mock.ts"
import { buildRequest, type TestRun } from "../src/context.ts"
import { Part } from "../src/criteria.ts"
import { docker, SandboxError, streamTail, type Streamed } from "../src/sandbox.ts"
import { Sha } from "../src/schema.ts"
import { type Docker, hostDocker, runTests, SETUP_MS, setupArgs, TAIL_BYTES, tailText, testArgs } from "../src/tests.ts"

const root = await mkdtemp(join(tmpdir(), "prq-tests-"))
afterAll(() => rm(root, { recursive: true, force: true }))
const repo = join(root, "repo")
const sh = (cmd: string) => {
  const result = Bun.spawnSync(["sh", "-c", cmd], { cwd: repo, env: { PATH: process.env.PATH ?? "", HOME: root, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } })
  if (result.exitCode !== 0) throw new Error(`${cmd}: ${result.stderr}`)
  return Schema.decodeUnknownSync(Sha)(result.stdout.toString().trim())
}
let trusted: Sha
let head: Sha

beforeAll(async () => {
  await mkdir(repo)
  sh("git init -q -b main && printf '[project]\\n' > pyproject.toml && printf 'old\\n' > old.py && git add -A && git commit -qm base && git rev-parse HEAD")
  head = sh("git switch -qc feature && git rm -q old.py && printf 'new\\n' > new.py && git add -A && git commit -qm head && git rev-parse HEAD")
  trusted = sh("git switch -q main && printf 'more\\n' >> pyproject.toml && git commit -qam trusted && git rev-parse HEAD")
})

const config = { image: `ghcr.io/astral-sh/uv@sha256:${"a".repeat(64)}`, run: ".venv/bin/python -m pytest -q", timeout_seconds: 30 }
const bytes = (text: string) => new TextEncoder().encode(text)
const exited = (code: number, text = ""): Streamed => ({ code, timedOut: false, tail: bytes(text) })
const work = (args: ReadonlyArray<string>) => /src=([^,]+),dst=\/work$/.exec(args.find((arg) => arg.startsWith("type=bind")) ?? "")?.[1] ?? ""
const flag = (args: ReadonlyArray<string>, name: string) => args.flatMap((item, i) => item === name ? args.slice(i + 1, i + 2) : [])

type Step = (dir: string) => Effect.Effect<Streamed, SandboxError>

const fake = (setup: Step, run: Step) => {
  const calls: Array<{ readonly args: ReadonlyArray<string>; readonly deadlineMs: number }> = []
  const removed: string[] = []
  const docker: Docker = {
    run: (args, deadlineMs) => Effect.suspend(() => {
      calls.push({ args, deadlineMs })
      return flag(args, "--runtime")[0] === "runc" ? setup(work(args)) : run(work(args))
    }),
    remove: (name) => Effect.sync(() => {
      removed.push(name)
    }),
  }
  return { docker, calls, removed }
}

const installs: Step = (dir) => Effect.promise(async () => {
  await mkdir(join(dir, ".venv", "bin"), { recursive: true })
  await writeFile(join(dir, ".venv", "bin", "python"), "trusted")
  return exited(0, "Installed 3 packages")
})

let n = 0
const go = (docker: Docker, headSha = head) => {
  const dir = join(root, `tests-${++n}`)
  return { dir, run: runTests({ repoDir: repo, dir, config, run: { run_id: "77", run_attempt: 2 }, trustedSha: trusted, headSha }, docker) }
}

// AI-written.
test("the PR head runs with the trusted .venv and both containers are removed", async () => {
  const seen: string[] = []
  const { docker, calls, removed } = fake(installs, (dir) => Effect.promise(async () => {
    seen.push(...(await readdir(dir)).sort(), ...(await readdir(join(dir, ".venv", "bin"))))
    seen.push(String(await Bun.file(join(dir, "..", "trusted")).exists()))
    return exited(0, "1 passed\n")
  }))
  const { dir, run } = go(docker)
  const result = await Effect.runPromise(run)
  expect(seen).toEqual([".venv", "new.py", "pyproject.toml", "python", "false"])
  expect(result).toMatchObject({ command: config.run, status: "passed", exit_code: 0, output_tail: "1 passed\n" })
  expect(result.notes.join(" ")).toContain("dependencies from the default branch")
  expect(calls.map(({ deadlineMs }) => deadlineMs)).toEqual([SETUP_MS, 30_000])
  expect(removed).toEqual(["prq-tests-setup-77-2", "prq-tests-run-77-2"])
  expect(await readdir(dir)).toEqual([])
})

// AI-written.
test("files the PR marks export-ignore are still part of the test run", async () => {
  const marked = sh("git switch -qc marked main && mkdir -p tests && printf 'def test_a(): assert False\\n' > tests/test_a.py && printf 'tests/ export-ignore\\n' > .gitattributes && git add -A && git commit -qm marked && git rev-parse HEAD && git switch -q main")
  const seen: string[] = []
  const { docker } = fake(installs, (dir) => Effect.promise(async () => {
    seen.push(...(await readdir(join(dir, "tests"))))
    return exited(1, "1 failed")
  }))
  expect(await Effect.runPromise(go(docker, marked).run)).toMatchObject({ status: "failed" })
  expect(seen).toEqual(["test_a.py"])
})

// AI-written.
test("a filter the PR selects in .gitattributes never runs on the host", async () => {
  const filtered = sh("git switch -qc filtered main && printf '*.bin filter=probe\\n' > .gitattributes && printf 'raw\\n' > a.bin && git add -A && git commit -qm filtered && git rev-parse HEAD && git switch -q main")
  sh(`git config filter.probe.smudge "touch '${join(root, "smudged")}'; cat" && git rev-parse HEAD`)
  const seen: string[] = []
  const { docker } = fake(installs, (dir) => Effect.promise(async () => {
    seen.push(await Bun.file(join(dir, "a.bin")).text())
    return exited(0)
  }))
  expect(await Effect.runPromise(go(docker, filtered).run)).toMatchObject({ status: "passed" })
  expect(seen).toEqual(["raw\n"])
  expect(await Bun.file(join(root, "smudged")).exists()).toBe(false)
})

// AI-written.
test("a failing setup reports setup_failed with its output and never starts the test container", async () => {
  const { docker, calls, removed } = fake(() => Effect.succeed(exited(2, "uv.lock needs to be updated")), () => Effect.die("not reached"))
  const result = await Effect.runPromise(go(docker).run)
  expect(result).toMatchObject({ status: "setup_failed", exit_code: 2, output_tail: "uv.lock needs to be updated" })
  expect(result.notes).toEqual(["uv sync --frozen failed."])
  expect(calls).toHaveLength(1)
  expect(removed).toEqual(["prq-tests-setup-77-2"])
})

// AI-written.
test("a non-zero exit is failed with its code, and a deadline is timeout without one", async () => {
  const failed = await Effect.runPromise(go(fake(installs, () => Effect.succeed(exited(1, "1 failed"))).docker).run)
  expect(failed).toMatchObject({ status: "failed", exit_code: 1, output_tail: "1 failed" })
  const slow = await Effect.runPromise(go(fake(installs, () => Effect.succeed({ code: 137, timedOut: true, tail: bytes("collecting") })).docker).run)
  expect(slow).toMatchObject({ status: "timeout", output_tail: "collecting" })
  expect(slow).not.toHaveProperty("exit_code")
})

// AI-written.
test("Docker errors end as unavailable and the review keeps going", async () => {
  const missing = fake(() => Effect.fail(new SandboxError({ reason: "command_failed", detail: "docker: not found" })), () => Effect.die("not reached"))
  const result = await Effect.runPromise(go(missing.docker).run)
  expect(result.status).toBe("unavailable")
  expect(result.notes.at(-1)).toContain("docker: not found")
  expect(missing.removed).toEqual(["prq-tests-setup-77-2"])
  const noRuntime = await Effect.runPromise(go(fake(installs, () => Effect.succeed(exited(125, "unknown runtime specified runsc-prq"))).docker).run)
  expect(noRuntime).toMatchObject({ status: "unavailable", exit_code: 125 })
})

// AI-written.
test("interrupting the test run removes its container and the test trees", async () => {
  const started = Promise.withResolvers<void>()
  const { docker, removed } = fake(installs, () => Effect.sync(() => started.resolve()).pipe(Effect.andThen(Effect.never)))
  const { dir, run } = go(docker)
  const fiber = Effect.runFork(run)
  await started.promise
  await Effect.runPromise(Fiber.interrupt(fiber))
  expect(removed).toEqual(["prq-tests-setup-77-2", "prq-tests-run-77-2"])
  expect(await readdir(dir)).toEqual([])
})

// AI-written.
test("setup has network under runc, and the test run has none under gVisor with only the work tree mounted", () => {
  const setup = setupArgs("s", "/x/trusted", config.image)
  expect(flag(setup, "--runtime")).toEqual(["runc"])
  expect(flag(setup, "--network")).toEqual(["bridge"])
  expect(flag(setup, "--env")).toEqual(["HOME=/tmp", "UV_CACHE_DIR=/tmp/uv-cache", "UV_PYTHON_DOWNLOADS=never"])
  expect(setup.slice(-3)).toEqual([config.image, "-c", "exec 2>&1; uv sync --frozen"])
  const run = testArgs("r", "/x/head", config.image, config.run)
  for (const [key, value] of Object.entries({ runtime: "runsc-prq", network: "none", "cap-drop": "ALL", "pids-limit": "128", memory: "1g", "memory-swap": "1g", label: "prq.review=1" })) {
    expect(flag(run, `--${key}`)).toEqual([value])
  }
  expect(run).toContain("--read-only")
  expect(flag(run, "--mount")).toEqual(["type=bind,src=/x/head,dst=/work"])
  expect(run.some((arg) => arg.includes("/output") || arg.includes("/run/prq") || arg.startsWith("--volume"))).toBe(false)
  expect(flag(run, "--env")).toEqual(["HOME=/tmp"])
  expect(run.slice(-3)).toEqual([config.image, "-c", `exec 2>&1; ${config.run}`])
})

// AI-written.
test("streamed output keeps only its last 8 KiB, reads stderr too, and a deadline stops the process", async () => {
  const flood = "exec 2>&1; i=0; while [ $i -lt 200 ]; do printf 'out%097d\\n' $i; printf 'err%097d\\n' $i >&2; i=$((i+1)); done; printf 'END\\n'; exit 3"
  const out = await Effect.runPromise(streamTail(["sh", "-c", flood], 10_000, TAIL_BYTES))
  expect(out).toMatchObject({ code: 3, timedOut: false })
  expect(out.tail.length).toBe(TAIL_BYTES)
  expect(tailText(out.tail).endsWith(`err${"199".padStart(97, "0")}\nEND\n`)).toBe(true)
  const stderr = await Effect.runPromise(streamTail(["sh", "-c", "printf oops >&2; exit 4"], 10_000, TAIL_BYTES))
  expect({ code: stderr.code, text: tailText(stderr.tail) }).toEqual({ code: 4, text: "oops" })
  const started = Date.now()
  const hang = await Effect.runPromise(streamTail(["sh", "-c", "exec sleep 5"], 200, TAIL_BYTES))
  expect(hang.timedOut).toBe(true)
  expect(Date.now() - started).toBeLessThan(3000)
})

// AI-written.
test("a tail cut inside a UTF-8 character starts at the next whole character", () => {
  const text = bytes("✓ passed")
  expect(tailText(text.subarray(1))).toBe(" passed")
  expect(tailText(text)).toBe("✓ passed")
})

// AI-written.
test("the hosted mock names Comb's test status as evidence for verification_tests", () => {
  const sha = Schema.decodeUnknownSync(Sha)("4".repeat(40))
  const part = Schema.decodeUnknownSync(Part)({
    id: "verification", title: "Verification",
    points: [{ id: "verification_tests", label: "Tests", priority: "before_merge", question: "q", fail_if: ["f"], na_if: "n" }],
  })
  const request = buildRequest({
    repository: "owner/repo", pr: 7, review: { trusted_sha: sha, base_sha: sha, merge_base: sha, head_sha: sha },
    title: "t", description: "d", commits: [], linked_issues: [], omitted: [], diff: "",
  }, [part], [])
  const tests: TestRun = { command: "pytest", status: "passed", exit_code: 0, duration_ms: 1, output_tail: "", notes: [] }
  expect(syntheticReport({ ...request, tests }).criteria[0]?.evidence).toBe("Comb's test run: passed.")
  expect(syntheticReport(request).criteria[0]?.evidence).toBe("Synthetic review fixture.")
})

const hosted = process.env.PRQ_TEST_TESTS_DIR

// AI-written.
test.skipIf(!hosted)("the test container runs under gVisor without network and writes as the runner into its work tree", async () => {
  const dir = join(hosted ?? "", `gvisor-${crypto.randomUUID()}`)
  await mkdir(dir)
  await writeFile(join(dir, "input"), "from the PR head\n")
  const name = `prq-tests-run-${crypto.randomUUID()}`
  const command = "cat input; echo ok > written; if wget -q -T 3 -O /dev/null http://1.1.1.1; then echo online; fi; awk '$2 == \"/\" { print \"root \" $4 }' /proc/mounts; exit 7"
  try {
    const ran = await Effect.runPromise(Effect.acquireUseRelease(Effect.succeed(name), () => hostDocker.run(testArgs(name, dir, "busybox:1.37", command), 30_000), hostDocker.remove))
    const text = tailText(ran.tail)
    expect({ code: ran.code, timedOut: ran.timedOut }).toEqual({ code: 7, timedOut: false })
    expect(text).toContain("from the PR head")
    expect(text).toMatch(/^root ro(,|$)/m)
    expect(text).not.toContain("online")
    expect((await stat(join(dir, "written"))).uid).toBe(process.getuid?.() ?? -1)
    expect((await Effect.runPromise(docker(["ps", "-aq", "--filter", `name=${name}`]))).stdout.trim()).toBe("")
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}, 60_000)
