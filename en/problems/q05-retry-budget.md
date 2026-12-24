---
description: "Before retrying, answer two questions. Can you be sure the request did not take effect? Is there enough time before the overall deadline to wait and complete another attempt? If the outcome of a write is unknown, check the original operation first."
---

# Why did a request return 429 without a retry, while a timed-out write ran twice?

[Engineering Problem Library](./index.md) / Q05 · Tasks and tool calls · Simulated case

::: tip What to check first
Before retrying, answer two questions. Can you be sure the request did not take effect? Is there enough time before the overall deadline to wait and complete another attempt? If the outcome of a write is unknown, check the original operation first.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R20 Regression test](#r20) · [C13 Checklist](#c13) · [Sources](#sources)

## Symptoms

A ticketing assistant is configured to retry at most twice. A read-only query stops at a 429, but when ticket creation takes two seconds longer, it leaves two tickets behind. The trace shows that reads use a streaming adapter, while both the SDK and the orchestration layer retry writes. “Twice” is a setting in just one layer.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The service explicitly rejects the request and tells you how long to wait before retrying | The request was not accepted and is still rate-limited | Wait at least as long as the service requires. If there is not enough time left, stop or queue the request |
| The connection drops after the first three lines were sent | Part of the result was delivered | Keep the sequence numbers and resume point. If the protocol does not support resumption, report the interruption instead of appending a new stream to the old one |
| The write was sent, but the response timed out | It is unknown whether the write took effect | Keep the original operation ID and look up the receipt. Hand off to a person if you cannot verify deduplication guarantees |

## Solution

Make one layer responsible for retries and count attempts by other layers against the same cap. Record when each attempt was sent, its phase, its response status, and which layer initiated the retry. Use bounded backoff for persistent rate limiting and reserve time for the next call.

For example, a task starts at 10:00:00 with a 30-second limit. After a restart at 10:00:24, only 6 seconds remain. If you must wait at least 5 seconds and reserve 2 seconds for the next request, do not send it. Persist the absolute deadline across processes, recalculate the remaining time using a trusted clock, and use a monotonic clock to measure elapsed time within a process.

## Verification {#verify}

Have the downstream service create a ticket and then drop the response. After recovery, it should find the original ticket, and the write count should still be one. Simulate the same delay for a read-only request and verify that it can retry the read within budget.

**Acceptance criteria:** Use test doubles to simulate a 429, an interrupted stream, and a timeout after a write. Backoff must stay within the overall time limit, partial output must not be appended twice, and an unknown write outcome must not trigger a new operation.

### Q08 · How do you keep the original task's remaining time after a process restart?

Resume with the persisted task deadline. Neither process restarts nor successive heartbeats may reset the overall time limit. An expired task must not start new steps.

### R20 · The rate-limit wait and the next request share the original deadline {#r20}

R20 only decides whether another request can be scheduled. It does not allocate or consume budget or simulate timing. Integration verification should recheck the original deadline immediately before dispatch and atomically claim an attempt, covering expiration while queued, exhausted attempts, and restarts. For writes with unknown outcomes, only verify the original result under a separate time limit. Do not resend automatically if verification times out.

<<< @/problems/examples/q05-r20.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q05-r20.test.mjs) from the repository root:

```sh
node --test problems/examples/q05-r20.test.mjs
```

### C13 · Checklist {#c13}

- Identify the single layer responsible for retries and the overall attempt limit for the task.
- Count waiting, queueing, execution, and recovery against the same overall time limit.
- When a write outcome is unknown, look up the original operation instead of resending it with a new key.
- Provide a way to resume partial output or explicitly report an interruption.

## Sources {#sources}

[LangChain #42567](https://github.com/langchain-ai/langchain/issues/42567) (issue report) · [CrewAI #9799](https://github.com/crewAIInc/crewAI/issues/9799) (issue report)

The reports concern retries of rate-limited streaming requests in a Mistral integration and retries by an outer layer when a synchronous local tool times out in CrewAI, respectively. These are different layers. The reports do not describe how either framework behaves in every integration.

## Further reading

[Q10 · How do you prevent duplicate processing when a task message is delivered twice?](./q10-duplicate-delivery.md) · [Related chapter](/build/chapter-04.html) · [Back to the problem index](./index.md)
