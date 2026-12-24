---
description: "When the user clicks Stop, block scheduling of new steps and show ‘Canceling.’ Wait for the worker to exit before reporting the execution status, and verify separately whether any external write was already committed."
---

# Why is the tool still running in the background after the user clicks Stop?

[Engineering Problem Library](./index.md) / Q09 · Long-running tasks and recovery · Simulated case

::: tip What to check first
When the user clicks Stop, block scheduling of new steps and show “Canceling.” Wait for the worker to exit before reporting the execution status, and verify separately whether any external write was already committed.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C15 Checklist](#c15) · [Sources](#sources)

## Symptoms

The user stops the task when the report upload reaches 95%. The browser immediately closes its subscription, but the upload process still holds the connection. Two seconds later, object storage reports success, yet the client shows “Canceled, no file created.” The client never waited for the worker to acknowledge the cancellation request.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The browser has disconnected, but the worker is still fetching the next page | The stop signal reached only the frontend | Write the cancellation intent to the task record. The worker checks it before claiming work and again before its next call |
| The worker has exited, but the connection count keeps rising | Cleanup runs only on the success path | Use a shared exit routine to close streams, wait for subtasks to exit, and return connections |
| An external receipt arrives before cancellation is confirmed | The write may already have committed | Check the object's status using the original operation ID and tell the user what actually happened. Reversal requires separate authorization |

## Solution

Assign each execution a unique epoch that is never reused. Resolve cancellation and the claiming of new steps atomically against the same task state; a one-time check of the cancellation flag before execution is not enough. Late callbacks from old epochs can add evidence for reconciliation, but cannot restart the task. An operation already sent downstream may not be interruptible. If necessary, show “Stopped further steps; verifying the current write.”

Set a finite wait for cancellation. If it expires, keep a background reconciliation task and a tracking ID. Do not leave the frontend waiting or treat a cancellation request as proof that a write was reversed.

## Verification {#verify}

Click Stop at three points: before the write, after submission but before the receipt, and after the receipt. Record the number of new steps, connections acquired and returned, and whether the object exists. Only in the first case can you promise that nothing was written, and only after confirming that the request was never sent.

**Acceptance criteria:** Use a long-running task double to simulate cancellation and completion racing while the task runs. No new steps should start. Confirm that background tasks exit, connections are returned, late results do not overwrite the terminal state, and committed results can still be looked up.

### C15 · Checklist {#c15}

- Cancellation intent is persisted and still blocks new steps after a restart.
- Every in-flight call has a path to exit, wait, or reconcile its outcome.
- There is evidence that streams and connections were released.
- Cancellation and external commits are shown separately, and old callbacks cannot restart the task.

## Sources {#sources}

[Mastra #33192](https://github.com/mastra-ai/mastra/issues/33192) (issue report)

The report describes the interface returning to idle before the backend confirms cancellation. The example separates “Stop generation” from “Undo delivery.”

## Further reading

[Q03 · The workflow shows success. How can you tell if the requested work is actually complete?](./q03-business-result.md) · [Related chapter](/run/chapter-10/overview.html) · [Back to the problem index](./index.md)
