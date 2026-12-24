# Group 24 CP3 report: Comb runs your coding agent on pull requests, in a GitHub Actions sandbox

**Team:** Daniel Sticker (stickerdaniel), heyvrann, sohanksome, UGisBusy
**Repository:** https://github.com/sohanksome/Comb
**Demo commit on `main`:** [`777a62f`](https://github.com/sohanksome/Comb/commit/777a62ff751fd6c7504c316b6a991e5b688ae6a9)
**Fixes after 21 Dec:** [listed below](#changes-after-the-presentation-on-21-dec)

## What Comb is

Comb runs a coding agent in your repository and reviews pull requests by your rules. The maintainer writes the checks in plain language in one file, `.prq/criteria.json`: about code, tests, UI details, descriptions or anything else the agent can read in the repository ([README](../README.md#setup-and-use)).

- **Coding agents:** Comb drives the agent through its normal terminal, so it isn't tied to one product. In our prototype, Claude Code, Codex, Pi and OpenCode each returned a valid review ([experiment E3](reviewer_experiments.md#which-parts-ran-together)). The demo commit ships with Claude Code.
- **The case we finished:** checking pull request descriptions. We picked one case so that we could finish and test it. The user sessions, the live trial and the demo video cover this case.
- **Open:** nobody has evaluated Comb with checks on code or UI details yet.

## Sections

| Section | Writer | Checker | File |
| --- | --- | --- | --- |
| R1 Technical | Daniel | heyvrann | [report_r1_technical.md](report_r1_technical.md) |
| R2 Design | sohanksome | heyvrann | [report_r2_design.md](report_r2_design.md) |
| R3 Evaluation | heyvrann | Daniel | [report_r3_evaluation.md](report_r3_evaluation.md) |
| R4 Team process | UGisBusy | Daniel | [report_r4_process.md](report_r4_process.md) |

## Changes after the presentation on 21 Dec

This report describes the version we presented, commit [`777a62f`](https://github.com/sohanksome/Comb/commit/777a62ff751fd6c7504c316b6a991e5b688ae6a9). Since then we merged three changes to the reviewer:

- [#69](https://github.com/sohanksome/Comb/pull/69), merged 21 Dec at 22:56: the agent can use the skills in the repository it reviews.
- [#70](https://github.com/sohanksome/Comb/pull/70), merged 22 Dec at 14:43: a maintainer can set one test command. Comb runs it on the PR's code before the agent starts, in a container without network, and shows the result in the review comment.
- [#68](https://github.com/sohanksome/Comb/pull/68), merged 22 Dec at 22:20: Polish findings are folded under their badge, so the findings to fix first stand out. They stay open when there is nothing else to read.

The user sessions in this report ran before all three changes. All other merges since `777a62f` changed only documentation. If a linked file on `main` differs from this report, the report is newer.

## Contributor graph

![Contributors to sohanksome/Comb on 24 Dec 2026: stickerdaniel 100 commits, UGisBusy 48, sohanksome 32, heyvrann 20](media/contributors-2026-12-24.png)

Taken on 24 Dec. The graph counts commits on `main` without merge commits. GitHub lists `claude` and `codex` because commits name them as co-authors. It doesn't show reviews or steward turns, so we link the code PR, the full revision cycle and the steward turns of each member in the [evidence table](cp3_evidence.md#individual-evidence).

## Appendix: links

- Repository: https://github.com/sohanksome/Comb
- Demo commit: [`777a62f`](https://github.com/sohanksome/Comb/commit/777a62ff751fd6c7504c316b6a991e5b688ae6a9)
- README: https://github.com/sohanksome/Comb/blob/main/README.md
- DECISIONS.md: https://github.com/sohanksome/Comb/blob/main/DECISIONS.md
- Install guide and results: [install_guide.md](install_guide.md), [install_results.md](install_results.md)
- User sessions: [outcome_sessions.md](outcome_sessions.md)
- Live trial on linkedin-mcp-server (E3): https://github.com/sohanksome/Comb/issues/65
- Demo video: `Group24_DemoVideo.mp4` in the submitted zip. The input and the decisions come from Daniel. The narration uses a clone of Daniel's voice, and an AI agent plays both roles in the demo, because no second person was available.
- All other sources cited in R1 to R4: [listed below](#sources-cited-in-r1-to-r4)

## Sources cited in R1 to R4

### Documents and results

- [`DECISIONS.md` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/DECISIONS.md) (R1)
- [`DECISIONS.md` at main](https://github.com/sohanksome/Comb/blob/main/DECISIONS.md) (R2, R4)
- [`README.md` at ca911e7](https://github.com/sohanksome/Comb/blob/ca911e7aa0dd0b44493171242830b0afcfea867e/README.md) (R1)
- [`README.md` at main](https://github.com/sohanksome/Comb/blob/main/README.md) (R3, R4)
- [`docs/cp3_evidence.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/cp3_evidence.md) (R4)
- [`docs/design_rationale.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/design_rationale.md) (R2)
- [`docs/evidence/live-review-2026-12-20.json` at main](https://github.com/sohanksome/Comb/blob/main/docs/evidence/live-review-2026-12-20.json) (R1)
- [`docs/evidence/live-tests-2026-12-21.json` at main](https://github.com/sohanksome/Comb/blob/main/docs/evidence/live-tests-2026-12-21.json) (R1)
- [`docs/interim_evaluation.md` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/docs/interim_evaluation.md) (R1)
- [`docs/interim_evaluation.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/interim_evaluation.md) (R3)
- [`docs/outcome_sessions.md` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/docs/outcome_sessions.md) (R1)
- [`docs/outcome_sessions.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/outcome_sessions.md) (R2, R3, R4)
- [`docs/prompt_suite.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/prompt_suite.md) (R3)
- [`docs/report_cp3.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/report_cp3.md) (R1, R4)
- [`docs/report_r2_design.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/report_r2_design.md) (R3)
- [`docs/reviewer_plan.md` at main](https://github.com/sohanksome/Comb/blob/main/docs/reviewer_plan.md) (R4)

### Code and configuration

- [`bot/criteria.json` at main](https://github.com/sohanksome/Comb/blob/main/bot/criteria.json) (R2)
- [`reviewer/profiles/claude.toml` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/profiles/claude.toml) (R1)
- [`reviewer/src/broker.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/broker.ts) (R1)
- [`reviewer/src/checks.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/checks.ts) (R1)
- [`reviewer/src/cli.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/cli.ts) (R1)
- [`reviewer/src/criteria.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/criteria.ts) (R1)
- [`reviewer/src/driver.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/driver.ts) (R1)
- [`reviewer/src/forge/Forge.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/forge/Forge.ts) (R1)
- [`reviewer/src/prompt.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/prompt.ts) (R1)
- [`reviewer/src/publish.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/publish.ts) (R1)
- [`reviewer/src/render.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/render.ts) (R1)
- [`reviewer/src/render.ts` at ec85bfd](https://github.com/sohanksome/Comb/blob/ec85bfd65e53d16a18fbf1d471d44f6b17a55443/reviewer/src/render.ts) (R1)
- [`reviewer/src/report.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/report.ts) (R1)
- [`reviewer/src/review.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/review.ts) (R1)
- [`reviewer/src/review.ts` at ec85bfd](https://github.com/sohanksome/Comb/blob/ec85bfd65e53d16a18fbf1d471d44f6b17a55443/reviewer/src/review.ts) (R1)
- [`reviewer/src/sandbox.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/sandbox.ts) (R1)
- [`reviewer/src/sidecar.ts` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/src/sidecar.ts) (R1)
- [`reviewer/src/tests.ts` at ec85bfd](https://github.com/sohanksome/Comb/blob/ec85bfd65e53d16a18fbf1d471d44f6b17a55443/reviewer/src/tests.ts) (R1)
- [`reviewer/templates/criteria.json` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/templates/criteria.json) (R1)
- [`reviewer/templates/criteria.json` at main](https://github.com/sohanksome/Comb/blob/main/reviewer/templates/criteria.json) (R2)
- [`reviewer/templates/github/README.md` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/templates/github/README.md) (R1)
- [`reviewer/templates/github/review.yml` at 777a62f](https://github.com/sohanksome/Comb/blob/777a62ff751fd6c7504c316b6a991e5b688ae6a9/reviewer/templates/github/review.yml) (R1)
- [`reviewer/test/fixtures/frozen/README.md` at main](https://github.com/sohanksome/Comb/blob/main/reviewer/test/fixtures/frozen/README.md) (R3)

### Pull requests and issues

[#35](https://github.com/sohanksome/Comb/pull/35), [#36](https://github.com/sohanksome/Comb/pull/36), [#37](https://github.com/sohanksome/Comb/issues/37), [#38](https://github.com/sohanksome/Comb/pull/38), [#40](https://github.com/sohanksome/Comb/pull/40), [#41](https://github.com/sohanksome/Comb/pull/41), [#42](https://github.com/sohanksome/Comb/pull/42), [#43](https://github.com/sohanksome/Comb/pull/43), [#44](https://github.com/sohanksome/Comb/pull/44), [#45](https://github.com/sohanksome/Comb/pull/45), [#46](https://github.com/sohanksome/Comb/pull/46), [#47](https://github.com/sohanksome/Comb/pull/47), [#49](https://github.com/sohanksome/Comb/pull/49), [#50](https://github.com/sohanksome/Comb/pull/50), [#51](https://github.com/sohanksome/Comb/pull/51), [#52](https://github.com/sohanksome/Comb/pull/52), [#53](https://github.com/sohanksome/Comb/pull/53), [#54](https://github.com/sohanksome/Comb/pull/54), [#55](https://github.com/sohanksome/Comb/pull/55), [#56](https://github.com/sohanksome/Comb/pull/56), [#57](https://github.com/sohanksome/Comb/pull/57), [#58](https://github.com/sohanksome/Comb/pull/58), [#59](https://github.com/sohanksome/Comb/pull/59), [#60](https://github.com/sohanksome/Comb/pull/60), [#61](https://github.com/sohanksome/Comb/pull/61), [#62](https://github.com/sohanksome/Comb/pull/62), [#63](https://github.com/sohanksome/Comb/pull/63), [#64](https://github.com/sohanksome/Comb/pull/64), [#65](https://github.com/sohanksome/Comb/issues/65), [#66](https://github.com/sohanksome/Comb/pull/66), [#67](https://github.com/sohanksome/Comb/pull/67), [#68](https://github.com/sohanksome/Comb/pull/68), [#69](https://github.com/sohanksome/Comb/pull/69), [#70](https://github.com/sohanksome/Comb/pull/70), [#71](https://github.com/sohanksome/Comb/pull/71), [#72](https://github.com/sohanksome/Comb/pull/72), [#73](https://github.com/sohanksome/Comb/pull/73), [#74](https://github.com/sohanksome/Comb/pull/74), [#75](https://github.com/sohanksome/Comb/pull/75)

### Commits and runs

- [run 50596835463](https://github.com/sohanksome/Comb/actions/runs/50596835463) (R1, R3)
- [commit `30d1ccd`](https://github.com/sohanksome/Comb/commit/30d1ccd) (R2)
- [commit `5a12718`](https://github.com/sohanksome/Comb/commit/5a12718) (R2)
- [commit `777a62f`](https://github.com/sohanksome/Comb/commit/777a62ff751fd6c7504c316b6a991e5b688ae6a9) (R1)

### Other

- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows (R1)
- https://github.com/stickerdaniel/linkedin-mcp-server/pull/1561 (R3)
- https://github.com/stickerdaniel/linkedin-mcp-server/pull/1630 (R3)
- https://github.com/stickerdaniel/linkedin-mcp-server/pull/1644 (R3)
- https://github.com/stickerdaniel/prq-spike/actions/runs/51076384651 (R1, R3)
- https://gvisor.dev/docs/ (R1)
