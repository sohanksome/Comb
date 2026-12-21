import { expect, test } from "bun:test"
import { readdirSync } from "node:fs"
import { Effect } from "effect"
import { buildRequest, descriptionDigest, encodeRequest, type PullRequestFacts, ReviewRequest } from "../src/context.ts"
import { handlers } from "../src/checks.ts"
import { dispatch, loadCriteria } from "../src/criteria.ts"
import type { CriterionResult } from "../src/outcome.ts"
import { decodeStrict, type Sha } from "../src/schema.ts"

const sha = (c: string) => c.repeat(40) as Sha

const facts = (description: string): PullRequestFacts => ({
  repository: "owner/repo",
  pr: 7,
  review: { trusted_sha: sha("1"), base_sha: sha("2"), merge_base: sha("3"), head_sha: sha("4") },
  title: "feat: add pagination",
  description,
  commits: [{ sha: sha("4"), message: "feat: add pagination\n\nBody." }],
  linked_issues: [{ number: 12, title: "Only the first page", body: "Steps" }],
  omitted: [{ path: "vendor/lib", kind: "gitlink" }],
  diff: "diff --git a/x b/x\n+secret line\n",
})

const criteria = Effect.runSync(loadCriteria(await Bun.file(`${import.meta.dir}/fixtures/criteria.json`).text()))
const scripted: CriterionResult[] = [{ id: "summary_filled", status: "pass", evidence: "has content" }]
const { judged } = dispatch(criteria, { summary_filled: () => scripted[0]! }, "")

const decode = (json: string) => Effect.runSync(decodeStrict(ReviewRequest, "request")(JSON.parse(json)))

const messagesDir = `${import.meta.dir}/fixtures/messages`
const messages = readdirSync(messagesDir).filter((file) => file.endsWith(".md")).sort()

// AI-written.
test("the request carries the facts, fixed paths and both criteria lists", () => {
  const request = buildRequest(facts("## Summary\n\nbody"), judged, scripted)
  expect(request.version).toBe(1)
  expect(request.repository).toBe("owner/repo")
  expect(request.pr).toBe(7)
  expect(request.review).toEqual({
    trusted_sha: sha("1"),
    base_sha: sha("2"),
    merge_base: sha("3"),
    head_sha: sha("4"),
    description_sha256: descriptionDigest("## Summary\n\nbody"),
  })
  expect(request.diff_path).toBe("/output/diff.patch")
  expect(request.candidate_path).toBe("/candidate")
  expect(request.report_path).toBe("/output/report.json")
  expect(request.judge).toEqual(judged)
  expect(request.scripted).toEqual(scripted)
})

// AI-written.
test("the diff and other extra facts stay out of the request", () => {
  const withExtra = { ...facts("text"), token: "do-not-copy" } as PullRequestFacts
  const encoded = encodeRequest(buildRequest(withExtra, judged, scripted))
  expect(encoded).not.toContain("secret line")
  expect(encoded).not.toContain("do-not-copy")
  expect(Object.keys(JSON.parse(encoded))).not.toContain("diff")
})

// AI-written.
test("the encoded request decodes strictly as a review request", () => {
  const request = buildRequest(facts("text"), judged, scripted)
  expect(decode(encodeRequest(request))).toEqual(request)
})

// AI-written.
test("the encoding is two-space JSON with one trailing newline", () => {
  const encoded = encodeRequest(buildRequest(facts("text"), judged, scripted))
  expect(encoded).toBe(`${JSON.stringify(JSON.parse(encoded), null, 2)}\n`)
  expect(encoded.endsWith("}\n")).toBe(true)
  expect(encoded.endsWith("\n\n")).toBe(false)
  expect(encoded.split("\n")[1]).toBe('  "version": 1,')
})

// AI-written.
test("every fixture description round-trips byte for byte", async () => {
  expect(messages).toHaveLength(5)
  for (const file of messages) {
    const description = await Bun.file(`${messagesDir}/${file}`).text()
    const decoded = decode(encodeRequest(buildRequest(facts(description), judged, scripted)))
    expect(decoded.description).toBe(description)
    expect(decoded.review.description_sha256).toBe(descriptionDigest(description))
  }
})

// AI-written.
test("line endings, control characters and non-ASCII text round-trip", () => {
  const description = "## Summary\r\n\r\n- café ✓ \u0000 \t tab\n> quote </script>"
  expect(decode(encodeRequest(buildRequest(facts(description), judged, scripted))).description).toBe(description)
})

// AI-written.
test("the digest is lowercase hex SHA-256 of the UTF-8 bytes", () => {
  expect(descriptionDigest("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
  expect(descriptionDigest("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")
  expect(descriptionDigest("é")).toBe("4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c")
})

// AI-written.
test("appending a space changes the digest", () => {
  expect(descriptionDigest("## Summary\n\nbody ")).not.toBe(descriptionDigest("## Summary\n\nbody"))
})

// AI-written.
test("CRLF and LF versions of a description have different digests", () => {
  expect(descriptionDigest("a\r\nb")).not.toBe(descriptionDigest("a\nb"))
})

const golden = (name: string) => Bun.file(`${import.meta.dir}/fixtures/expected/${name}`).text()
const pinnedFacts = async (): Promise<PullRequestFacts> => ({
  ...facts(await Bun.file(`${messagesDir}/linkedin-mcp-server-pr1415.md`).text()),
  title: "feat: add pagination", linked_issues: [], omitted: [], diff: "",
})

// AI-written.
test("without a test run the encoded request is byte for byte the one before the tests field existed", async () => {
  const pinned = await pinnedFacts()
  const both = dispatch(criteria, handlers, pinned.description)
  expect(encodeRequest(buildRequest(pinned, both.judged, both.scripted))).toBe(await golden("request.json"))
})

// AI-written.
test("a test run survives the real encoder and the strict decoder", () => {
  const tests = {
    command: ".venv/bin/python -m pytest -q", status: "failed" as const, exit_code: 1, duration_ms: 812,
    output_tail: "1 failed ✗\n", notes: ["dependencies from the default branch"],
  }
  const encoded = encodeRequest({ ...buildRequest(facts("text"), judged, scripted), tests })
  expect(JSON.parse(encoded).tests).toEqual(tests)
  expect(decode(encoded).tests).toEqual(tests)
  expect(() => decode(encoded.replace('"failed"', '"flaky"'))).toThrow()
})
