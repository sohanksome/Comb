import { expect, test } from "bun:test"
import { Effect, Schema } from "effect"
import { buildRequest, type ReviewRequest, type TestRun } from "../src/context.ts"
import { makeJudge } from "../src/judge.ts"
import { loadProfile } from "../src/profile.ts"
import { prompt } from "../src/prompt.ts"
import { SandboxError } from "../src/sandbox.ts"
import { Sha } from "../src/schema.ts"

const before = await Bun.file(`${import.meta.dir}/fixtures/expected/prompt.txt`).text()
const tests: TestRun = { command: "pytest", status: "passed", exit_code: 0, duration_ms: 5, output_tail: "1 passed", notes: [] }
const profile = Effect.runSync(loadProfile(await Bun.file(`${import.meta.dir}/../profiles/claude.toml`).text()))

const promptSeen = async (request: ReviewRequest) => {
  const prompts: string[] = []
  const judge = makeJudge({
    profile, prq: "", herdr: "", image: "", timing: { pollMs: 1, serverReadyMs: 1, reviewMs: 1 },
    inference: { model: "m", budget: { requests: 1, request_bytes: 1, response_bytes: 1, in_flight: 1, deadline_seconds: 1 }, executable: { _tag: "release", archive: "" }, access: { _tag: "subscription" } },
  }, (run) => {
    prompts.push(run.prompt)
    return Effect.fail(new SandboxError({ reason: "runtime_unavailable", detail: "fixture" }))
  })
  await Effect.runPromise(judge(request, { workspace: "", candidate: "", output: "" }))
  return prompts
}

const sha = Schema.decodeUnknownSync(Sha)("4".repeat(40))
const request = buildRequest({
  repository: "owner/repo", pr: 7, review: { trusted_sha: sha, base_sha: sha, merge_base: sha, head_sha: sha },
  title: "t", description: "d", commits: [], linked_issues: [], omitted: [], diff: "",
}, [], [])

// AI-written.
test("without a test run the agent gets the prompt byte for byte as before", async () => {
  expect(await promptSeen(request)).toEqual([before])
})

// AI-written.
test("with a test run the agent gets one more sentence that names Comb's run and keeps every other sentence", async () => {
  const [seen = ""] = await promptSeen({ ...request, tests })
  const sentence = "`tests` in the request holds the result of the repository's test command, run by Comb on the PR head offline with the default branch's dependencies. Use it as evidence for points about tests or verification, and say it was Comb's run, not the contributor's."
  expect(seen.replace(` ${sentence}`, "")).toBe(before)
  expect(seen).toBe(prompt({ tests }))
  expect(seen.indexOf(sentence)).toBeLessThan(seen.indexOf("Decide each point"))
})
