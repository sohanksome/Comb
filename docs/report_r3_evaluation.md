# R3 Evaluation: does Comb lead to better PR descriptions?

> Claude Opus 5.6 wrote the text from the recorded evidence. heyvrann reviewed it and wrote the next tests in section 6.

**In short:** we can't show that it does. In three user sessions, Comb pointed out all 12 planted faults, but participants fixed only 5 of them. Without Comb they fixed 6 of 12. On two real contributor pull requests (PRs), Comb made one request. Nobody has acted on it, and we now count it as wrong. Both samples are too small to say that Comb helps or that it hurts.

## 1. What we measured

| Evidence | Question it answers | Version | What it can't show |
| --- | --- | --- | --- |
| User sessions (E2) | Does a person write a better description after a Comb review? | Comb at `527a755`, live | How real contributors behave |
| Live trial (E3) | Do real contributors act on Comb's requests? | Comb at `527a755`, live | A rate, with only 2 PRs |
| Offline replay (N7) | Does the pipeline turn saved answers into the right results? | Comb at the demo commit `777a62f` | Whether the model judges well |
| Prompt suite, CP2 (C5, C6) | Does the model agree with us, and with itself? | The Python bot from CP2 | How Comb judges |
| Prompt suite, Comb | Does Comb's agent agree with us? | Comb at the demo commit `777a62f`, live model | Stability, or how Comb judges with the template it ships with |

Only the first two rows involve people using Comb. After those sessions, [#63](https://github.com/sohanksome/Comb/pull/63) changed how two of the fixes are worded, so the demo commit isn't exactly what participants saw.

## 2. User sessions (E2)

**Method.** Three people from outside the team each edited two faulty PR descriptions, one alone and one after a live Comb review. Each draft had the same four planted faults: no problem stated, no issue link, a wrong fact and a vague verification. A teammate who didn't run the session counted how many of the four were fixed. The order and the task with Comb rotated ([procedure and scoring](outcome_sessions.md#scoring)). A fourth session was planned but didn't take place.

**Faults fixed, out of 4** ([session records](outcome_sessions.md#results)):

| Participant | First task | Alone | With Comb | Difference |
| --- | --- | ---: | ---: | ---: |
| P1 | alone | 1 (Task A) | 2 (Task B) | +1 |
| P2 | alone | 1 (Task B) | 0 (Task A) | −1 |
| P3 | with Comb | 4 (Task B) | 3 (Task A) | −1 |
| **Total** | | **6 of 12** | **5 of 12** | **−1** |

**By fault, number of descriptions fixed, out of 3:**

| Planted fault | Alone | With Comb | Comb pointed it out |
| --- | ---: | ---: | ---: |
| Wrong fact | 3 | 2 | 3 |
| No problem stated | 1 | 2 | 3 |
| Vague verification | 1 | 1 | 3 |
| No issue link | 1 | 0 | 3 |
| **Total** | **6** | **5** | **12** |

**Time.** Editing took 7:38, 7:45 and about 15:00 alone, and 5:12, 7:28 and about 10:00 with Comb. The with-Comb times leave out the wait for the review (2:02, 1:45 and 1:48). All three edited faster with Comb, but counting the wait, P2 was slower (9:13). The order and the task changed too, and P3's times are rough.

## 3. Live trial on real pull requests (E3)

Daniel requested reviews on two open contributor PRs in linkedin-mcp-server, which he maintains, and counted responses from 18 to 19 Dec ([#65](https://github.com/sohanksome/Comb/issues/65)).

| Measure | Count |
| --- | ---: |
| Contributor PRs reviewed | 2 |
| Requests Comb made | 1 |
| Requests addressed by a contributor commit | 0 of 1 |
| Requests the maintainer judged wrong | 1 of 1 |

Comb's request on [#1630](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1630#issuecomment-7830932573) was about the description, which an author can change without a commit. We therefore checked the edit history again on 22 Dec: the description hasn't changed since the review. The author has commented since, but not about the request. We count this as no response.

Daniel first counted the request as correct and changed that to wrong on 22 Dec ([#65](https://github.com/sohanksome/Comb/issues/65)). Comb asked the author to say that `get_feed` callers used to get posts without being told that the read had failed. [Another contributor had pointed out](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1630#discussion_r4961095004) that no real call returns posts and an error together, so the fix changes nothing for callers.

**Against our own plan.** The [evaluation plan](../README.md#part-3-evaluation-plan-draft) set a minimum for calling the tool a success. We didn't reach it:

| Minimum in the plan | Result on 22 Dec |
| --- | --- |
| 20 contributor PRs reviewed, 10 of them merged or closed | 2 reviewed, both still open |
| At least half of the requests resolved by contributors | 0 of 1 |
| Fewer than 40% of merged PRs need maintainer commits (baseline 55%) | Not measured, neither PR is merged |
| 3 outside contributors interviewed | 0. The E2 participants played the author of a prepared PR |

## 4. Offline tests

**Replay (N7).** The replay feeds saved answers for two PRs through Comb's pipeline and compares the results with sohanksome's labels. It agrees on **23 of 24** points, and the same result passed in CI on the demo commit ([run 50596835463](https://github.com/sohanksome/Comb/actions/runs/50596835463)). No model runs in this test. The saved answers were reconstructed from CP2 results, and sohanksome changed 11 of the 24 labels after seeing conflicts with the rules or the pipeline output ([details](../reviewer/test/fixtures/frozen/README.md)). So 23 of 24 shows that the pipeline works, not that Comb is 96% accurate.

**Prompt suite on the CP2 bot (C5, C6).** These runs did call the model, but through the Python bot in November. It matched our expected results on 88 of 90 points after one rule fix ([prompt_suite.md](prompt_suite.md#round-2-after-the-fix)). To test stability, we ran it three times on each of four PRs. All three runs agreed on 35 of 36 points, 9 per PR ([interim_evaluation.md](interim_evaluation.md#stability-does-the-bot-agree-with-itself)).

**Prompt suite on Comb.** On 22 Dec Daniel ran the same 10 PRs through Comb on the demo commit, with one review per PR. It matched our expected results on **89 of 90** points ([run 51076384651](https://github.com/stickerdaniel/prq-spike/actions/runs/51076384651)). The number has four limits:

- **One run.** It says nothing about stability. How often Comb agrees with itself is still unknown.
- **The suite's rules.** The run used the rules from CP2, not the template Comb ships with. Seven of the nine points are worded differently in the template or missing from it.
- **Rules fixed on the same PRs.** In November we fixed one of these rules, `problem_stated`, using the same 10 PRs. The result doesn't show how Comb does on PRs it wasn't tuned on.
- **Different input.** Comb's agent reads the repository itself, while the CP2 bot got a fixed context. So 89 against 88 compares two different tools and doesn't show an improvement.

The one miss is `verification_how` on [#1561](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1561), where we expected a pass. Its Verification section reads "Use search people with different page value and see different people". Comb failed it as an instruction to the reader that doesn't say the author ran the check or what they saw. Both CP2 testers also wanted more concrete proof on this PR ([R2](report_r2_design.md#1-written-feedback-and-what-it-changed)), so our expected result may be too lenient. We left it unchanged and count the point as a miss.

## 5. What didn't work, and how far to trust this

**Negative findings**

- **Finding a fault didn't get it fixed.** Comb pointed out 12 of 12 planted faults, and 7 stayed unfixed.
- **One description got worse with Comb.** P2 replaced "counted from 0" with "counted from none", which is also wrong, and deleted the Verification section. Each session had only one review, so we don't know whether a second one would have caught this.
- **No one linked the issue after Comb asked.** P1 expected Comb to name the issue, and P2 wasn't sure whether to look for one. The number was in the brief they were given.
- **Much of the review was noise for one participant.** P2 said about 70% of the information wasn't very helpful. No participant acted on a Polish finding.
- **Comb's only request on a real PR was wrong.** It described a problem for callers that no real call can cause (section 3).
- **Our starting checks miss code bugs.** On [#1644](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1644#issuecomment-7830929776) all 9 applicable checks passed, while another review bot found a serious bug that the author then fixed. Daniel, as the maintainer, found a review of the description alone of limited use.

**Limits**

- **Three participants.** The totals differ by a single fault, so one more fix with Comb would have made them equal.
- **Task and condition are mixed up.** Without P4, Comb was used twice on Task A and once on Task B. Task A also had the lower scores overall (4 of 12, against 7 of 12 for Task B).
- **Order.** P3 saw Comb first and then scored 4 of 4 alone. They may have learned from the review, which would hide a benefit of Comb.
- **Scoring.** One person scored each description. P1 and P2 were scored blind. For P3, the scorer could see which description had Comb.
- **Sessions differed from the procedure.** Five of the six edits ran over the 6-minute limit. P1 and P2 posted their edits as comments, and both were allowed to use AI to understand the code base.
- **We evaluated our own tool.** We wrote the drafts, the faults and the checks. In E3, the maintainer who judged the request is on our team.

## 6. What we would test next

1. **Run the prompt suite through Comb three times per PR** to test its stability. So far we have one run.
2. **Allow a second review in the sessions.** Comb is meant to be used again after a fix, and P2's result shows why that matters.
3. **Test the changes made since.** Check whether the new fix texts from #63 lead to more issue links and concrete checks.
4. **Run more user sessions** with people outside the team, spread evenly over both tasks and both orders. Three participants are too few to tell an effect of Comb from chance.
