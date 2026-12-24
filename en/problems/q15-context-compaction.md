---
description: "Keep task state verifiable and summarize discussion that need not be kept verbatim. Before retrying, verify the goal, active constraints, pending calls, and event order."
---

# How can you tell whether important information was lost when compacting message history?

[Engineering Problem Library](./index.md) / Q15 · Context and memory · Simulated case

::: tip What to check first
Keep task state verifiable and summarize discussion that need not be kept verbatim. Before retrying, verify the goal, active constraints, pending calls, and event order.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C18 Checklist](#c18) · [Sources](#sources)

## Symptoms

The user first says “Ship to Shanghai,” then changes the request to “Ship to Hangzhou. Get a quote first; don't place the order.” Both messages arrive in the same second. The system has sent shipping-rate query t8 but hasn't received a response. If the summary says only “The user is preparing a shipment,” the system might use the wrong city or create an order as soon as it resumes.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The final prohibition is gone | The summary preserved only what the user wanted done | Record the final intent, prohibited actions, and their scope separately, and retain the source events |
| A response exists but t8 is missing | The cutoff split the call-response pair | Move the cutoff and preserve the unresolved call and its subsequent events verbatim |
| Different cities appear on different restores | Events are sorted by timestamp alone | Use commit sequence numbers within the same event stream and preserve causal relationships across branches |

## Solution

Divide the history into a closed segment, structured state, and recent messages kept verbatim. Summarize only the closed segment and mark its cutoff sequence number. Record that the previous address was superseded so a later summary doesn't present both cities as valid again.

Create a candidate snapshot, then restore it in a copy. Check the active constraints, the set of pending calls, and the actions allowed next. If anything differs, keep the old snapshot or pause to clarify. Don't decide whether to replace a snapshot based on textual similarity between the summaries.

## How to verify {#verify}

Lower the budget enough to trigger two rounds of compaction, and add the response to t8 between them. After each restore, the system may only provide a quote. After the second restore, it should be able to read the shipping rate without issuing the same query again.

**Acceptance criteria:** Create events with identical timestamps, an unfinished call, and conflicting old and new requirements. After restoring, verify that key constraints, call-response pairing, and the order of the final turn are correct, while ordinary history can still be compacted.

### C18 · Checklist {#c18}

- The original request and the latest effective change can be located.
- Events with the same timestamp have a deterministic order.
- Calls and responses are neither cut off nor duplicated.
- The old snapshot is replaced only after restore verification passes.

## Sources {#sources}

[AgentScope #4877](https://github.com/agentscope-ai/agentscope/issues/4877) (bug report) · [Google ADK #8787](https://github.com/google/adk-python/issues/8787) (bug report)

One report concerns a user request lost on retry after compaction; the other concerns the order of events with identical timestamps. This example combines both edge cases in a single test history.

## Further reading

[Q52 · The first turn works. Why can't the second turn find the corresponding tool call?](./q52-call-pairing.md) · [Related chapter](/build/chapter-05.html) · [Back to the problem index](./index.md)
