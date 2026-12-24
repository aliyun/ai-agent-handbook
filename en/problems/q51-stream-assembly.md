---
description: "Track text, tool arguments, and the stream's final state separately. Empty text only means that a chunk contains no body text. Execute a tool call only after assembling it according to the protocol, validating its arguments, and confirming authorization."
---

# Why wasn't the tool call in the streaming response executed?

[Engineering Problem Library](./index.md) / Q51 · Streaming and multimodality · Simulated case

::: tip What to check first
Track text, tool arguments, and the stream's final state separately. Empty text only means that a chunk contains no body text. Execute a tool call only after assembling it according to the protocol, validating its arguments, and confirming authorization.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [R30 Regression test](#r30) · [C28 Checklist](#c28) · [Sources](#sources)

## Symptoms

A read-only price lookup receives five events. The first has empty text. The second starts call c7. The third and fourth provide the product ID and quantity, respectively. The fifth signals that the call is complete. If the loop exits on the first event, monitoring can see the call but the executor never receives it.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The raw stream contains c7, but the normalized events do not | The adapter reads only the first chunk or skips non-text content | Iterate through every output item and preserve its type, sequence number, and call ID |
| Argument fragments arrive without a call-completion signal | The stream disconnected early or some chunks are missing | Wait within the time limit or resume according to the protocol; mark the call incomplete when the deadline expires |
| Redelivery of the same event executes the tool twice | Execution was triggered by a chunk rather than a complete call | Claim each call only once using its task and call ID, and look up the existing state on redelivery |

## Solution

Check how the protocol defines deltas and snapshots. Append deltas in sequence and replace the previous value with a snapshot. Do not mix the two. If the stream can interleave calls, buffer each output item and call ID separately. The fact that the JSON parses does not mean no more fragments will arrive.

Once the call request is complete and has not yet run, check required fields, authorization, and whether the call has already been processed. If the stream ends with outstanding items, give them an explicit state. If the tool ran but delivery of its result was interrupted, reconcile the receipt against the original call instead of executing again on reconnection.

## How to verify {#verify}

Replay the five events and deliver the last one twice. The price lookup should happen only once. Then omit the last event or disconnect partway through the quantity. Advance the test clock to the deadline. The page should stop waiting, and the price lookup count should be zero.

**Acceptance criteria:** Use a stub stream to simulate a missing final frame, an early disconnect, and duplicate delivery separately. Do not execute calls with incomplete arguments or execute a second time on duplicate delivery. The page should show the correct final state within the time limit.

### R30 · Keep consuming after empty text, handle each complete call once per stream, and do not execute if the stream disconnects before the completion signal {#r30}

R30 tests only a single authorized read-only stream, including a clean end without a complete call. A real integration also needs to check buffer limits, actual timeouts, and deduplication across connections.

<<< @/problems/examples/q51-r30.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q51-r30.test.mjs) from the repository root.

```sh
node --test problems/examples/q51-r30.test.mjs
```

### C28 · Checklist {#c28}

- Route events by output type and call ID.
- Distinguish deltas, snapshots, and completion events according to the protocol.
- Validate, authorize, and deduplicate before executing.
- Show distinct final UI states for timeouts, disconnects, and unknown outcomes.

## Sources {#sources}

[Spring AI #7414](https://github.com/spring-projects/spring-ai/issues/7414) (bug report)

The report concerns a response in Spring AI 2.0.2 that contained multiple generations, with later generations left unprocessed. The empty text chunk, disconnect, and duplicate event above are simulated scenarios.

## Further reading

[Q52 · Why does the second turn report no matching tool call when the first turn worked?](./q52-call-pairing.md) · [Related chapter](/run/chapter-12.html) · [Back to the problem index](./index.md)
