import { expect, test } from "bun:test"
import { Effect, Exit } from "effect"
import { parseConfig } from "../src/config.ts"

const valid = `
agent = "claude"
model = "claude-review"

[upstream]
url = "http://127.0.0.1:8317"

[budget]
requests = 200
request_bytes = 8000000
response_bytes = 16000000
in_flight = 4
deadline_seconds = 900
`

const parse = (toml: string) => Effect.runSyncExit(parseConfig(toml))

// AI-written.
test("a complete config decodes", () => {
  const exit = parse(valid)
  expect(Exit.isSuccess(exit) && exit.value.budget.in_flight).toBe(4)
})

// AI-written.
test("an unknown key is rejected", () => {
  expect(Exit.isFailure(parse(`${valid}\nfallback = "runc"`))).toBe(true)
})

// AI-written.
test("a zero budget is rejected", () => {
  expect(Exit.isFailure(parse(valid.replace("in_flight = 4", "in_flight = 0")))).toBe(true)
})

// AI-written.
test("an upstream that is not http is rejected", () => {
  expect(Exit.isFailure(parse(valid.replace("http://127.0.0.1:8317", "unix:///run/prq.sock")))).toBe(true)
})

// AI-written.
test("broken TOML is rejected", () => {
  expect(Exit.isFailure(parse("agent = "))).toBe(true)
})

const digest = `ghcr.io/astral-sh/uv@sha256:${"a".repeat(64)}`
const withTests = (image: string, timeout: number) =>
  `${valid}\n[tests]\nimage = "${image}"\nrun = ".venv/bin/python -m pytest -q"\ntimeout_seconds = ${timeout}\n`

// AI-written.
test("a config without [tests] decodes without a tests field", () => {
  const exit = parse(valid)
  expect(Exit.isSuccess(exit) && Object.hasOwn(exit.value, "tests")).toBe(false)
})

// AI-written.
test("a [tests] table with a pinned image and a timeout from 1 to 180 seconds decodes", () => {
  for (const timeout of [1, 180]) {
    const exit = parse(withTests(digest, timeout))
    expect(Exit.isSuccess(exit) && exit.value.tests).toEqual({ image: digest, run: ".venv/bin/python -m pytest -q", timeout_seconds: timeout })
  }
})

// AI-written.
test("a [tests] image without a sha256 digest is rejected", () => {
  for (const image of ["ghcr.io/astral-sh/uv:latest", "ghcr.io/astral-sh/uv@sha256:abc", `--privileged@sha256:${"a".repeat(64)}`]) {
    expect(Exit.isFailure(parse(withTests(image, 60)))).toBe(true)
  }
})

// AI-written.
test("a [tests] timeout outside 1 to 180 seconds or an extra key is rejected", () => {
  for (const timeout of [0, 181, 1.5]) expect(Exit.isFailure(parse(withTests(digest, timeout)))).toBe(true)
  expect(Exit.isFailure(parse(`${withTests(digest, 60)}setup = "pip install ."\n`))).toBe(true)
})
