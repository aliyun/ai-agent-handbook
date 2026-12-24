---
description: The publishing platform sent the report, but the process exited before writing its checkpoint. How can you recover the task using the original publication receipt?
---

# How do you resume an interrupted task without publishing the report twice?

[Engineering Problem Library](./index.md) / Q06 · Long-running tasks and recovery · Simulated case

::: tip Check the original publication operation before advancing the task
A checkpoint that says only “Report generated” does not mean the report was never sent. Look up the original operation in the publication ledger first. You can record a matching success receipt as a historical fact, but advance the task only if it is still waiting for this publication and the worker resuming it still has execution rights.
:::

[Decide what to do next](#decision) · [Online exercise (Chinese only)](/challenges/02-resume/) · [R07 Regression test](#r07) · [C02 Checklist](#c02)

## Symptoms

The weekly report agent restarts at 09:00. Its last checkpoint says “Generation complete,” but the work group already has a weekly report. The question is not “Is there a report in the group?” It is “Did the original publication take effect, and can the current task still proceed?”

## Minimal reproduction

| Time | Task store | Publishing platform |
| --- | --- | --- |
| 08:58:00 | Save task `weekly`, version 3, target `team-A`, the content digest, and operation `send-17` | No record yet |
| 08:58:01 | Still waiting for the publication result | Published with receipt `pub-52` |
| 08:58:02 | Process exits without saving the receipt | The receipt can still be looked up by `send-17` |
| 09:00:00 | The worker resuming the task still reads “Generation complete” | One publication record exists |

Move the interruption to before the request was sent. The worker reads the same checkpoint, but the platform has no report. If it just looks for “the first unchecked step,” it sends the report twice in the scenario in the table.

## Root cause

Business progress and external side effects are not part of the same write transaction. The task store proves how far progress was last recorded. Only the publishing platform's final receipt can prove whether the specified operation succeeded. Even with a success receipt, the task may have been canceled, switched to another version or publication operation, or taken over by another worker. The publication still happened, but the receipt cannot advance the current task under those conditions.

## Common misconceptions

Finding a report with the same name does not identify the original operation. An empty first lookup does not mean the report was never sent. Adding only a local lock still leaves a window in which the report has been sent but not recorded. Checking only the version on write-back cannot catch cancellation or operation replacement within the same version.

## Solution {#decision}

Before sending, persist the publication intent, binding it to the task, version, operation ID, recipient, and content digest. On recovery, use the original ID to query a trusted ledger. Restart counts, machine names, and attempt numbers cannot replace the original operation ID.

| Evidence found | Recovery action |
| --- | --- |
| A trusted receipt confirms publication and matches the original intent exactly | Idempotently record the receipt for audit under the original operation; do not resend. Advance progress atomically only if the current intent still matches, the task state allows it, and the worker resuming the task still has execution rights |
| Still processing, no record found, or outcome unknown | Recheck under the platform's contract within the original deadline. If you cannot confirm the result, pause the step and hand off with the operation ID and lookup results |
| You can prove the operation as a whole did not take effect and cannot execute later | Verify the current intent, authorization, deduplication guarantees, and remaining budget before considering a retry under the publishing platform's contract |
| The original operation published the report, but the task was canceled, switched versions or operations, or was taken over | Keep only the original operation's receipt. Do not advance the current task, issue an automatic correction, or resend |

## Example code

The function has no publishing tool. `recordReceipt` only records what happened to the original operation; it does not update the task. `saveIfCurrent` must check the current intent, a state that allows progress, and the execution `epoch` in the same conditional write. The execution coordinator updates `epoch` on takeover to reject stale workers. Production systems must also check that the lease is still valid if they use leases. In this example, `recorded` means the publication step has been recorded, not that the whole task has met its acceptance criteria.

<<< @/problems/examples/q06-r07.test.mjs#resume{js}

## Verification

### R07 · Regression test {#r07}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q06-r07.test.mjs
```

[View the complete test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q06-r07.test.mjs)

Expect **10 tests to pass**. After two consecutive recoveries, there is still only one simulated publication record. A mismatched receipt, an empty lookup, or an outcome other than success does not advance progress. If the version changes, the task is canceled or its operation is replaced within the same version, or another worker takes over during recovery, keep the original operation receipt without overwriting current progress.

The test uses only an in-memory ledger and serialized snapshots. It does not verify real restarts, concurrency, or platform deduplication. After integrating with the real system, terminate the test process after publication succeeds externally but before it writes the checkpoint. Then have two workers resume concurrently and check the number of effective publications on the platform, the original receipt, and the current task state separately.

### C02 · Checklist for task recovery {#c02}

```text
- [ ] Before sending, save the task, version, original operation ID, recipient, and content digest.
- [ ] Cover interruptions before sending, during sending, and after publication succeeds but before the checkpoint is written.
- [ ] Distinguish an empty lookup, an accepted operation still in progress, and a final success receipt.
- [ ] Keep a separate audit trail for the original receipt. Check intent, state, and current execution rights atomically when advancing progress.
- [ ] Reconfirm authorization, deduplication guarantees, and the original deadline before retrying.
- [ ] Verify the actual send count against platform records and assign a clear owner to investigate unknown outcomes.
```

## Further reading

See [Chapter 10 §10.1.3: Responsibilities for recovery and idempotency](/run/chapter-10/overview.html#_10-1-3-恢复与幂等的责任划分) and [Q01: What to verify after a write times out](./q01-refund-timeout.md#decision). The [hands-on recovery exercise (Chinese only)](/challenges/02-resume/) defines `not_found` as proof that the operation did not execute. Do not apply that interpretation to the first empty lookup on a real platform.
