---
description: "Inspect the history actually sent on the second turn. Each tool receipt must point to exactly one original call. Tool names, return order, and identical arguments cannot replace the call ID."
---

# Why does the second turn report no matching tool call when the first turn worked?

[Engineering Problem Library](./index.md) / Q52 · Tasks and tool calls · Simulated case

::: tip What to check first
Inspect the history actually sent on the second turn. Each tool receipt must point to exactly one original call. Tool names, return order, and identical arguments cannot replace the call ID.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [R31 Regression test](#r31) · [Sources](#sources)

## Symptoms

The first turn looks up the weather in Beijing and Hangzhou in parallel, using calls a and b, respectively. Hangzhou returns first. If the framework assigns IDs by return order, it may bind Hangzhou's result to a. If the adapter then assigns a new ID to a in the outbound request, the server cannot even find the original call.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Calls and receipts use different sets of IDs | Two adapter steps assigned IDs independently | Assign IDs once on intake, persist the mapping, and reuse it on outbound requests |
| The ID sets match, but the cities are swapped | Results were bound by array position | Carry the call ID from the dispatch context and check each result against its original task |
| Only receipts remain after compaction | Summarization cut the message group short | Preserve the full group of original calls and results, and store incomplete groups separately |

## Solution

If the server supplies an ID, send it back unchanged as required by the protocol. Generate and save a client ID on first receipt only if the protocol allows it. If the protocol requires an original server ID and it is missing, quarantine the record rather than inventing a plausible ID.

Re-encode completed receipts from the same turn using the roles and ordering required by the target API. Keep calls that are awaiting approval pending. Do not fill gaps in the history with empty success receipts. The example below checks only a completed message group that expects one final receipt per call.

## How to verify {#verify}

Have b return first. Persist the whole event group and then restore it. Assert that a still maps to Beijing and b to Hangzhou. Then remove a's receipt or replace it with a second receipt for b. The group should be rejected before the next turn is sent.

**Acceptance criteria:** Have two test tools with the same name return in reverse order, then compact and restore the history. Each receipt must still point to exactly one original call. Explicitly quarantine the control with an intentionally missing receipt instead of fabricating a success result.

### R31 · Match results by original call ID after restore when tools with the same name return in reverse order {#r31}

R31 only verifies matching by original call ID after a JSON round trip. Context compaction and the format of the next model request still need to be tested with the real adapter.

<<< @/problems/examples/q52-r31.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q52-r31.test.mjs) from the repository root.

```sh
node --test problems/examples/q52-r31.test.mjs
```

## Sources {#sources}

[Google ADK #8829](https://github.com/google/adk-python/issues/8829) (bug report)

The report concerns a missing call ID that led to different IDs being generated for the call and its result. The example uses two tools with the same name to verify the association.

## Further reading

[Q15 · How can you check whether important information was lost after compacting message history?](./q15-context-compaction.md) · [Related chapter](/build/chapter-06.html) · [Back to the problem index](./index.md)
