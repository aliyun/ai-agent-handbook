---
description: "Mark the first meaningful content the user sees, the last content, and the terminal state on one trace so you can see where the time went. Start with the step blocking completion."
---

# Why does the final step still take tens of seconds when the first character appears quickly?

[Engineering Problem Library](./index.md) / Q27 · Observability and diagnostics · Simulated case

::: tip What to check first
Mark the first meaningful content the user sees, the last content, and the terminal state on one trace so you can see where the time went. Start with the step blocking completion.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

Start the clock when the user clicks Send. At 0.4 seconds, “Checking inventory” appears. At 0.5 seconds, inventory and delivery lookups start in parallel and return at 2 and 12 seconds, respectively. The answer is visible at 13 seconds, but the button isn't available again until 31 seconds. The last 18 seconds are the first place to look.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The request was received, but the first step starts much later | Queueing or a wait for a connection from the pool | Compare enqueue, dequeue, and first downstream request times |
| The last part of the answer waits for a branch | The join is limited by the slowest dependency | Record each branch's start, end, and dependencies, and check whether the slow branch is necessary |
| The content is complete, but the completion signal is late | Checkpoint writes, stream closure, or client-side processing | Compare the times of the last content, the server's terminal-state message, and browser consumption |

## Solution

The two lookups overlap, so the parallel segment takes 11.5 seconds. Adding the durations would overcount by 1.5 seconds. Next, break down the interval from 13 to 31 seconds. If saving doesn't finish until 30 seconds, compare serialized byte counts and write times for short and long sessions. If the terminal state was already sent at 13 seconds, investigate proxy buffering and the frontend state machine instead.

Use the same monotonic clock in the frontend to measure elapsed time. Across hosts, correlate by trace and account for clock skew. Report heartbeats, empty text, and static placeholders separately. Critical writes still need confirmation. Don't show success early just to reduce reported latency.

## How to verify {#verify}

Add 3 seconds each to queueing, the longest-running tool call, and final storage, in separate runs. Extra queueing delays the first meaningful answer content, not counting the 0.4-second placeholder. A slower tool delays the last part of the answer. If storage begins only after the last answer content has been sent, it delays only the terminal state. Then extend the shorter branch by 1 second. If it remains off the critical path, total elapsed time should stay roughly the same.

**Acceptance criteria:** Independently delay queueing, the tool call, and final storage. The report must attribute each delay correctly and distinguish when the server sends the terminal state, when the stream closes, and when the client re-enables the button.

## Sources {#sources}

[LangGraph #10229](https://github.com/langchain-ai/langgraph/issues/10229) (related case)

Repeatedly serializing the history of a long session is one possible source of overhead. The timings in this example are simulated. Use actual spans to distinguish storage, tool execution, and stream closure.

## Further reading

[Q26 · How do you reconstruct the full trace of a request across multiple agents?](./q26-trace.md) · [Related chapter](/governance/chapter-13.html) · [Back to the problem index](./index.md)
