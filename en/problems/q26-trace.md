---
description: Work backward from the final receipt to verify call relationships and find breaks between queueing, consumption, and retries in a multi-agent task.
---

# How do you reconstruct the full trace of a request across multiple agents?

[Engineering Problem Library](./index.md) / Q26 · Observability and diagnostics · Simulated case

::: tip Start with the attempt that actually delivered the artifact
Use the trusted publishing receipt to identify the publish attempt. Then follow the business relationships supported by evidence, working back through the artifact version, consumption attempt, and queued message. If there's a gap, mark the last verifiable edge. Don't fill the gap with evidence from a different retry.
:::

[Solution](#decision) · [R13 Regression test](#r13) · [C06 Checklist](#c06)

## Symptoms

An intake agent receives a request for a daily report and queues it for a formatting agent. A publishing tool then delivers the report. The same task has three formatting attempts, two of which produce different versions. Records arrive out of order. Which attempt produced the artifact identified by this receipt?

## Minimal reproduction

The trusted receipt from the simulated publishing service identifies task `T7`, publish call `b/4`, and artifact `daily@3`. Call identifiers in the table are shorthand for `traceId/spanId`. All records belong to T7 and are ordered by when the collector received them.

| Call | Step and evidence | Selected upstream business call |
| --- | --- | --- |
| b/4 | Publish `daily@3`, referencing consumption attempt `w-2` | b/3 |
| a/1 | Accept the task | None |
| c/3 | Consume `m-7` in attempt `w-1`; no artifact produced | a/2 |
| d/4 | Publish `daily@4`, referencing consumption attempt `w-3` | d/3 |
| b/3 | Consume `m-7` in attempt `w-2`; produce `daily@3` | a/2 |
| a/2 | Enqueue `m-7` in attempt `e-1` | a/1 |
| d/3 | Consume `m-7` in attempt `w-3`; produce `daily@4` | a/2 |

Work backward from `b/4` through `b/3 → a/2 → a/1`. The message and enqueue attempt recorded by `b/3` must match `a/2`'s `m-7` / `e-1`. Remove the upstream edge from `b/3`, and even if all records are still present and `d/4` has a complete path, you still can't use it to complete the path for `b/4`.

## Root cause

The task ID finds the related records, but it doesn't tell you which operation triggered which. Once a message crosses a queue, the consumer can start a new trace. If the message didn't carry the producer's context, or the consumer extracted the context but didn't record the relationship, both traces can still look normal on their own.

## Common pitfalls

Don't sort by time and link adjacent records. Collector delays, clock skew, and parallel retries all affect ordering. A gap doesn't prove a business step didn't run. Check sampling, export failures, and retention as well.

::: details Try it · Why might the enqueue record still be missing when the message header contains traceparent?
Check that the context extracted on the consumer side corresponds to the enqueue operation, then check whether the producer's record was sampled and exported successfully. A message carrying context and a record being available in the observability platform are two independent conditions.
:::

## Solution {#decision}

1. Assign a stable task ID at entry. When enqueueing, record the message ID and enqueue attempt. At consumption, record the corresponding message and enqueue attempt together with the current consumption attempt. Don't reuse attempt IDs on retries.
2. Propagate trace context in synchronous calls. On asynchronous sends, inject it into message attributes and extract it at consumption. When a consumer starts a new trace, it can use a Span Link to record the relationship to the enqueue call. It can also continue the original trace if that reflects the actual semantics.
3. Get the publish call and actual artifact version from the publishing service's trusted receipt. Work backward to verify which consumption attempt the publish record references, whether that attempt produced the same version, and whether it matches the queued message and enqueue attempt. Keep only approved identifiers in trace attributes, not a copy of the full daily report.
4. Run a broken-trace drill. Separately remove the message context and the producer's exported record. Check evidence from sending, receiving, and exporting to verify that troubleshooting can distinguish propagation failures from missing collection data.

## Example code

The test treats the publishing service's receipt as trusted input. It doesn't infer the terminal node from collection order or the last publish record. The fixture's `upstream` is the business edge selected for this delivery path. Tracing backward should go through publishing, consumption, enqueueing, and intake. Projecting only one edge per step is not an OpenTelemetry restriction on parents or Links. A real span can have both a parent and multiple Links. For batch consumption, verify each message separately.

<<< @/problems/examples/q26-r13.test.mjs#trace{js}

## How to verify

### R13 · Regression test {#r13}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q26-r13.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q26-r13.test.mjs)

Expect **7 tests to pass**. They cover selecting the terminal call from a receipt amid multiple out-of-order retries, missing edges, cross-task records, duplicate IDs, cycles, and mismatches in versions, messages, or attempts. `connected` means only that the evidence for the selected path is consistent. It isn't a business outcome and doesn't establish that the task succeeded, the report is correct, or other branches are complete. The tests don't start a collector or verify OTel context propagation or export.

### C06 · Checklist for cross-agent tracing {#c06}

```text
- [ ] The task ID is searchable across retries, and each attempt has its own ID.
- [ ] A call is identified by its traceId and spanId together.
- [ ] A consumption record can be traced back to its queued message and enqueue attempt, and context propagation can be checked at both ends.
- [ ] A trusted receipt identifies the specific publish call; the artifact version and consumption attempt can both be verified backward from it.
- [ ] For a broken trace, distinguish propagation, sampling, and export problems. Never fill in edges based on adjacent timestamps.
```

## Further reading

See [Chapter 13 §13.4.2 Audit facts and verifiable chains of evidence](/governance/chapter-13.html#_13-4-2-审计事实与可复核证据链) and [OpenTelemetry context propagation](https://opentelemetry.io/docs/concepts/context-propagation/). To verify which input version a delivery used, see [Q16: Handoff acceptance](./q16-handoff.md#decision).
