---
description: "Define the outcome the user wants, then look for a receipt that independently proves it. The scheduler finishing, a command exiting, a downstream service accepting a request, and the requested action taking effect are four distinct events."
---

# The workflow shows success. How can you tell if the requested work is actually complete?

[Engineering Problem Library](./index.md) / Q03 · Tasks and tool calls · Simulated case

::: tip What to check first
Define the outcome the user wants, then look for a receipt that independently proves it. The scheduler finishing, a command exiting, a downstream service accepting a request, and the requested action taking effect are four distinct events.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R19 Regression test](#r19) · [Sources](#sources)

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

## Sources {#sources}

[CrewAI #10953](https://github.com/crewAIInc/crewAI/issues/10953) (issue report)

The report discusses CrewAI's `or_()` join path signaling completion even when all upstream paths fail. It does not describe all ways of joining branches. The weekly report delivery above is a simulated case.

## Further reading

[Q01 · A refund request timed out. Can it be sent again?](./q01-refund-timeout.md) · [Related chapter](/build/chapter-06.html) · [Back to the problem index](./index.md)
