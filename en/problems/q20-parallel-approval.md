---
description: "Record each approval and advance the corresponding pending item. Identify it by run, branch, and approval request. Don't exit the processing loop after the first match."
---

# Why does only one branch resume when both were approved?

[Engineering Problem Library](./index.md) / Q20 · Multi-agent collaboration · Simulated case

::: tip What to check first
Record each approval and advance the corresponding pending item. Identify it by run, branch, and approval request. Don't exit the processing loop after the first match.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [R24 Regression test](#r24) · [Sources](#sources)

## Symptoms

Task r7 has three pending items. Quote A and inventory B are approved at the same time, while payment C is still awaiting confirmation. The interface shows two approvals, but only A is in the queue. Resubmitting the whole batch might run A twice.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Two confirmations arrive, but only one is persisted | Processing returns after parsing the first item | Check the input index, request ID, and database result for each item |
| Two items are confirmed, but only one is enqueued | Deduplication uses the root task as its key, or a commit was interrupted | Record the intent to resume using the pending item's unique key and commit it with the state change |
| Two items are enqueued, but only one produces output | One branch overwrites another branch's state | Check consumption and merge records per branch, then investigate concurrent writes |

## Solution

Before resuming, recheck the approver, the approved content version, and the approval's validity period. Use a conditional update to move the corresponding item from waiting to ready and record the event to be sent in the same commit. On duplicate confirmations, return the original result. Report unknown requests separately and leave the other pending items unchanged.

Some runtimes require the complete resume mapping in one submission. Follow that contract and resume in a batch rather than making two concurrent resume calls against the same old snapshot. Consumers still need to deduplicate by pending item ID and record successful resumption separately from successful external execution.

## How to verify {#verify}

Submit B, A, B and simulate the process exiting after state is committed but before events are sent. After restart, send the pending events and compare the consumption records for A, B, and C. Checking that the total is two isn't enough.

**Acceptance criteria:** Use test approvals to reverse the order in which the two branches receive their confirmations, and deliver one confirmation twice. Each approved branch resumes once; the branch still awaiting approval doesn't start.

### R24 · Advance each item with a verified approval without waking other branches {#r24}

R24 only verifies how already validated approvals are routed. It doesn't cover durable commits or resumption. Integration tests must also recheck current authorization before execution. The execution count should be zero if approval has expired, been revoked, or the parameters have changed.

<<< @/problems/examples/q20-r24.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q20-r24.test.mjs) from the repository root.

```sh
node --test problems/examples/q20-r24.test.mjs
```

## Sources {#sources}

[Google ADK #8515](https://github.com/google/adk-python/issues/8515) (bug report)

The report describes how only the first branch continues when multiple confirmations are submitted together. This article examines how confirmation events are dispatched; each framework still requires you to follow its own resume API.

## Further reading

[Q59 · All parallel tasks succeeded. Why is one result missing from the saved state?](./q59-concurrent-state.md) · [Related chapter](/run/chapter-12.html) · [Back to the problem index](./index.md)
