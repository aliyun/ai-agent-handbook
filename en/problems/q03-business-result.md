---
description: "Define the outcome the user wants, then look for a receipt that independently proves it. The scheduler finishing, a command exiting, a downstream service accepting a request, and the requested action taking effect are four distinct events."
---

# The workflow shows success. How can you tell if the requested work is actually complete?

[Engineering Problem Library](./index.md) / Q03 · Tasks and tool calls · Simulated case

::: tip What to check first
Define the outcome the user wants, then look for a receipt that independently proves it. The scheduler finishing, a command exiting, a downstream service accepting a request, and the requested action taking effect are four distinct events.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R19 Regression test](#r19) · [Wrap-up gate](#wrapup) · [Sources](#sources)

## Symptoms

The user asks to send version 7 of the weekly report to the operations team. The export command returns 0, the notification service returns 202, and the workflow shows green. But the recipients have not received the report. Looking up operation send-72 shows that the message is waiting for approval. At this point, all you can tell the user is “Submitted, awaiting approval.”

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The exit code is nonzero, but the workflow reached the aggregation node | An adapter swallowed the error, or the join condition is too permissive | Retain the status of each required branch and verify them individually |
| There is a request ID but no proof of delivery | The request was accepted, but delivery is not confirmed | Report that the request is still processing and provide a way to look it up using the original request ID |
| The receipt shows success but names the test group as the destination | The evidence belongs to a different operation | Check the operation, artifact, version, and recipients; stop the incorrect success notification |

## Solution

Store execution status separately from delivery status. Record this delivery as successful only when a trusted business system confirms that the specified version reached the intended recipients. If the command itself fails but the external action may already have happened, check the records before resending.

For batch sends, record confirmation per recipient. If nine recipients received the report and one is still awaiting approval, show partial completion. Arrange a corrective action only for an item that definitively failed and is still authorized.

## Verification {#verify}

Have the test service return a queued status, the wrong version, and then the correct version. Replay the first queued callback. Only the correct receipt should move the task to completion. The late, stale event must not move a confirmed result back to queued.

**Acceptance criteria:** Use a test double to return a nonzero exit code, an awaiting-approval status, and a zero exit code with no business receipt. Without authoritative delivery evidence, none should be shown as complete. Add a control case: “Nonzero exit, but a trusted delivery receipt is found using the original operation ID.” Retain the execution warning, mark the report as delivered, and do not resend it.

### R19 · Only a matching final delivery receipt completes the task; late callbacks do not roll it back {#r19}

The example below uses fixed inputs to verify the local decision logic. After connecting the real system, you still need to follow the steps above to verify the full delivery path.

<<< @/problems/examples/q03-r19.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q03-r19.test.mjs) from the repository root:

```sh
node --test problems/examples/q03-r19.test.mjs
```

## The agent says the edits are done. Why can't a teammate pull the code? {#wrapup}

When a coding agent reports “done,” its edits may still be uncommitted in the working tree, or committed locally but never pushed. Wrap-up actions produce no immediate visible feedback, so the model has little drive to perform them, and skipping them raises no error. The next session or teammate sees the old state, and continuing from there causes overwrites. This is the same family as the delivery receipt above, except the evidence lives in the version-control repository and the work log rather than in a downstream business system.

### Agree on deliverables first, then verify each one

The wrap-up gate never reads the model's self-report; it checks only the agreed deliverables and their independent evidence:

| Agreed deliverable | Where to verify | Verdict |
| --- | --- | --- |
| Code committed | `git status --porcelain` shows none of this task's changes, and the new commit SHA can be resolved | Missing SHA or leftover changes → incomplete |
| Pushed to the specified remote | After `git fetch`, `git branch -r --contains <sha>` lists the target branch, or compare the branch pointer from `git ls-remote` | Commit absent on the remote → “Committed locally, not pushed” |
| Work log records this task | Search the log file by task ID | Not found → incomplete; add the entry |

A task that only requires a local patch passes without a push. A task that explicitly requires a push must not be marked complete when the remote lacks the commit, even if the working tree is clean. When the remote is unreachable or authorization is insufficient, show “Verification pending”: treat unknown as neither success nor failure.

### Concrete implementation of the wrap-up gate (Stop hook)

Run the following decision in the session-end hook: its inputs are the agreed deliverables and independent query results, and its outputs are a completion state plus a list of gaps. The gate is **read-only** — it never runs `git commit` or `git push` on the user's behalf, and it never executes shell text appearing in the model's reply.

<<< @/problems/examples/q03-r35.test.mjs#example{js}

```sh
node --test problems/examples/q03-r35.test.mjs
```

See R35 for three contrast cases: a local-only task passes without a push; a push-required task whose remote lacks the commit shows “Committed locally, not pushed”; an unverifiable remote shows “Verification pending.”

### When authorization is insufficient or the user stops

Preserve progress and describe the gaps. Do not commit or push automatically, and do not block exit repeatedly. When the user presses stop, mark the state as “Paused,” list the gaps, and let a person decide whether to continue or abandon; if gaps remain after exit has been blocked once, hand over to a human instead of looping the block.

## Sources {#sources}

[CrewAI #10953](https://github.com/crewAIInc/crewAI/issues/10953) (issue report) · [ai-agent-handbook #45](https://github.com/aliyun/ai-agent-handbook/issues/45) (production retrospective, wrap-up gate section)

The report discusses CrewAI's `or_()` join path signaling completion even when all upstream paths fail. It does not describe all ways of joining branches. The weekly report delivery above is a simulated case; the wrap-up gate section comes from a real production retrospective, and the commit SHAs and task IDs in the example are equivalent synthetic data.

## Further reading

[Q01 · A refund request timed out. Can it be sent again?](./q01-refund-timeout.md) · [Related chapter](/build/chapter-06.html) · [Back to the problem index](./index.md)
