# Group 24 CP3 report: Comb runs your coding agent on pull requests, in a GitHub Actions sandbox

**Team:** Daniel Sticker (stickerdaniel), heyvrann, sohanksome, UGisBusy
**Repository:** https://github.com/sohanksome/Comb
**Demo commit on `main`:** [`777a62f`](https://github.com/sohanksome/Comb/commit/777a62ff751fd6c7504c316b6a991e5b688ae6a9)
**Fixes after 21 Dec:** [listed below](#changes-after-the-presentation-on-21-dec)

## What Comb is

Comb runs a coding agent in your repository and reviews pull requests by your rules. The maintainer writes the checks in plain language in one file, `.prq/criteria.json`: about code, tests, UI details, descriptions or anything else the agent can read in the repository ([README](../README.md#setup-and-use)).

- **The problem:** maintainers get more pull requests than they can review. On [linkedin-mcp-server](https://github.com/stickerdaniel/linkedin-mcp-server), 158 contributors had opened 343 pull requests by 24 Dec 2026. The maintainer pushed their own commits to 59 of the 128 merged ones. We counted without the maintainer's own pull requests, bots and merge commits.
- **Why an agent:** our first version sent the diff and the changed files in one prompt, at about $0.31 per review ([cost](interim_evaluation.md#cost-what-does-a-review-cost)). An agent opens the files it needs itself. We haven't measured its total usage ([DECISIONS.md](../DECISIONS.md)).
- **Where it runs:** in GitHub Actions. We picked it because standard runners are [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
- **Coding agents:** Comb drives the agent through its normal terminal, so it isn't tied to one product. In our prototype, Claude Code, Codex, Pi and OpenCode each returned a valid review ([experiment E3](reviewer_experiments.md#which-parts-ran-together)). The demo commit ships with Claude Code. The maintainer sets the model in one line of [`.prq/config.toml`](../reviewer/templates/github/README.md).
- **The case we finished:** checking pull request descriptions. We picked one case so that we could finish and test it. The user sessions and the live trial cover this case. In the sessions, Comb found all 12 planted mistakes, but the participants fixed only 5 of them ([R3](report_r3_evaluation.md#5-what-didnt-work-and-how-far-to-trust-this)). So Comb now tells people what to do first ([#63](https://github.com/sohanksome/Comb/pull/63)). We haven't tested that change with users.
- **Other checks:** in the demo video, Comb reviews a pull request against three checks we wrote for security, UI components and error messages. It found all three planted mistakes ([prq-spike #11](https://github.com/stickerdaniel/prq-spike/pull/11)). Nobody has evaluated such checks with users yet.
- **Planned next:** Comb only posts a comment today. We want it to request changes on GitHub when an important rule is broken.

## What we learned from our own pull requests

Our first check asks whether a description still matches the code. On 24 Dec we looked at this in our own repository. In 39 of our 67 pull requests, we changed code or docs after opening the pull request.

| At the end | Pull requests |
| --- | --- |
| The description still fit (25) | [#14](https://github.com/sohanksome/Comb/pull/14), [#15](https://github.com/sohanksome/Comb/pull/15), [#16](https://github.com/sohanksome/Comb/pull/16), [#20](https://github.com/sohanksome/Comb/pull/20), [#21](https://github.com/sohanksome/Comb/pull/21), [#22](https://github.com/sohanksome/Comb/pull/22), [#23](https://github.com/sohanksome/Comb/pull/23), [#25](https://github.com/sohanksome/Comb/pull/25), [#26](https://github.com/sohanksome/Comb/pull/26), [#27](https://github.com/sohanksome/Comb/pull/27), [#29](https://github.com/sohanksome/Comb/pull/29), [#31](https://github.com/sohanksome/Comb/pull/31), [#34](https://github.com/sohanksome/Comb/pull/34), [#36](https://github.com/sohanksome/Comb/pull/36), [#41](https://github.com/sohanksome/Comb/pull/41), [#43](https://github.com/sohanksome/Comb/pull/43), [#44](https://github.com/sohanksome/Comb/pull/44), [#45](https://github.com/sohanksome/Comb/pull/45), [#49](https://github.com/sohanksome/Comb/pull/49), [#50](https://github.com/sohanksome/Comb/pull/50), [#52](https://github.com/sohanksome/Comb/pull/52), [#59](https://github.com/sohanksome/Comb/pull/59), [#67](https://github.com/sohanksome/Comb/pull/67), [#70](https://github.com/sohanksome/Comb/pull/70), [#72](https://github.com/sohanksome/Comb/pull/72) |
| Something was outdated, missing or wrong (14) | [#9](https://github.com/sohanksome/Comb/pull/9), [#18](https://github.com/sohanksome/Comb/pull/18), [#28](https://github.com/sohanksome/Comb/pull/28), [#30](https://github.com/sohanksome/Comb/pull/30), [#38](https://github.com/sohanksome/Comb/pull/38), [#42](https://github.com/sohanksome/Comb/pull/42), [#46](https://github.com/sohanksome/Comb/pull/46), [#47](https://github.com/sohanksome/Comb/pull/47), [#51](https://github.com/sohanksome/Comb/pull/51), [#62](https://github.com/sohanksome/Comb/pull/62), [#64](https://github.com/sohanksome/Comb/pull/64), [#68](https://github.com/sohanksome/Comb/pull/68), [#71](https://github.com/sohanksome/Comb/pull/71), [#73](https://github.com/sohanksome/Comb/pull/73) |

Two runs of Claude Opus 5.6 read the description and the final diff of all 39, without seeing each other's answers. They agreed on every pull request whether the description fits. None of us has read all 39 by hand.

## Sections

| Section | Writer | Checker | File |
| --- | --- | --- | --- |
| R1 Technical | Daniel | heyvrann | [report_r1_technical.md](report_r1_technical.md) |
| R2 Design | sohanksome | heyvrann | [report_r2_design.md](report_r2_design.md) |
| R3 Evaluation | heyvrann | Daniel | [report_r3_evaluation.md](report_r3_evaluation.md) |
| R4 Team process | UGisBusy | Daniel | [report_r4_process.md](report_r4_process.md) |

## Changes after the presentation on 21 Dec

The report describes the demo commit. We merged three reviewer changes later: [#69](https://github.com/sohanksome/Comb/pull/69) (the agent can use the repository's skills), [#70](https://github.com/sohanksome/Comb/pull/70) (one test command per repository) and [#68](https://github.com/sohanksome/Comb/pull/68) (Polish findings are folded). The user sessions ran before them. If a linked file on `main` differs, the report is newer.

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
- Demo video: `Group24_DemoVideo.mp4` in the submitted zip. The input and the decisions come from Daniel. Gemini Neon wrote the spoken text, and Claude Opus 5.6 edited it and made the slides. The narration uses a clone of Daniel's voice. An AI agent prepared the demo pull request and started both reviews from Daniel's account, because no second person was available ([prq-spike #11](https://github.com/stickerdaniel/prq-spike/pull/11)). The scene with two people is rebuilt from the notes of [user session P3](outcome_sessions.md#session-p3), where sohanksome and a person from outside the team used Comb together in a video call. We didn't record the call.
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
