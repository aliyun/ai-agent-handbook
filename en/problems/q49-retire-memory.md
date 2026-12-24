---
description: "Identify which lesson was retrieved, injected, and influenced the incorrect decision. Temporarily disable the lesson in a controlled comparison to verify its impact, then decide whether to keep, restrict, or archive it based on where it still applies."
---

# As the lesson library grows, how do you decide which lessons to retire?

[Engineering Problem Library](./index.md) / Q49 · Skills and self-evolution · Simulated case

::: tip What to check first
Identify which lesson was retrieved, injected, and influenced the incorrect decision. Temporarily disable the lesson in a controlled comparison to verify its impact, then decide whether to keep, restrict, or archive it based on where it still applies.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

Lesson E17 says, “Hand off to a human after seven days.” The new channel has switched to fourteen days, while the old channel still uses seven days. E17 has been the most frequently retrieved lesson recently. Deleting it outright would leave the old channel without guidance that still applies.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Errors occur only in the new channel | The lesson's scope has changed | Restrict retrieval by channel and effective date, and retain a version of the old rule |
| The lesson was retrieved but did not make it into the final request | The only evidence of a connection is that both appear in the logs | Check what was trimmed and what instructions are currently active before attributing the error to the lesson |
| Unrelated tasks also change noticeably after the lesson is disabled | Other entries took its place, or the index changed | Record replacement candidates, ranking, and budget; control those variables and retest |

## Solution

Freeze a read-only copy of the library and its index. Split samples into three groups: retrieval hits in the new channel, hits in the old channel, and controls with no hit. Run the original version, a version with only E17 suppressed, and a version with E17 restricted by channel. Disable automatic write-back so the evaluation does not change the library.

For example, if errors drop from 6/20 to 1/20 in the new channel but rise from 0/20 to 4/20 in the old one, keep testing the restricted version. Verify it independently against current business rules; do not decide whether to delete the lesson using the combined total. For important eligibility decisions, use the controlled source of rules as the authority.

## How to verify {#verify}

Add boundary requests for days 7, 8, 14, and 15, and review the reasons for decisions by channel. Switch back to the old index and rerun the test to confirm that you restored the same records and configuration.

**Acceptance criteria:** Disabling the lesson should reduce the errors you targeted without regressing critical cases that previously worked. If the sample is too small or the results are inconclusive, keep a recoverable version instead of deleting the lesson based on how often it is used.

## Sources {#sources}

[Research on memory management](https://arxiv.org/abs/2505.16067) (research basis)

Memory management research provides context for examining how errors accumulate. The thresholds for disabling entries, the business groupings, and the rollback steps are part of the verification approach proposed here.

## Further reading

[Q13 · The memory was retrieved, so why wasn't it used in this answer?](./q13-memory-injection.md) · [Related chapter](/optimization/chapter-23.html) · [Back to the problem index](./index.md)
