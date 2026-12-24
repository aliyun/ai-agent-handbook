---
description: "Treat retrieval, inclusion in the model input, and use in the answer as three independently verifiable events. Correlate them using the same request ID and memory version."
---

# Why didn't the answer use a memory that was successfully retrieved?

[Engineering Problem Library](./index.md) / Q13 · Context and memory · Simulated case

::: tip What to check first
Treat retrieval, inclusion in the model input, and use in the answer as three independently verifiable events. Correlate them using the same request ID and memory version.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [Sources](#sources)

## Symptoms

A test customer's preference is “Add K7 at the end of the ticket.” Retrieval returns K7 at 80 ms, but the model request was already sent at 35 ms. Monitoring shows retrieval succeeded, yet K7 was never in this request. Switching to a stronger model cannot make up for those 45 ms.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Retrieval completes after the model request is sent | The first pass cannot read the asynchronous result | Set a bounded wait for required material. If it times out, ask a follow-up or make the gap explicit |
| K7 is present after ranking but disappears before the request is sent | Context truncation removed it, or the template failed to include it | Check the budgets for each context section and the actual message roles; reserve room for required constraints |
| K7 is in the request but not in the answer | An instruction in the current turn may have overridden it | First check whether the user explicitly asked to omit it this time, then test whether the model follows the instruction |

## Solution

At four points—when retrieval returns, after reranking, after assembling the context, and at the model adapter's output boundary—log redacted record IDs and versions, elapsed times, and reasons for dropping records. Logs from before template rendering cannot prove what actually reached the model. Do not store entire private memories for production troubleshooting.

Separate required constraints from optional personalization. If an optional preference arrives late, it can wait until the next turn. The execution layer must verify conditions that affect business eligibility rather than relying on the model to remember them. Check that late results belong to the correct conversation turn.

## Verification {#verify}

Have a test double return K7 before the model request is sent and, in a separate run, after it is sent. Then add enough history to trigger truncation. Finally, add “Don't include a sign-off this time.” In that case, omitting K7 is correct.

**Acceptance criteria:** Use a uniquely identifiable memory to compare a short context with one close to the budget limit. Record retrieval, inclusion in the model input, and use in the answer separately. A record dropped during truncation must not be reported as a retrieval miss.

## Sources {#sources}

[AgentScope #4956](https://github.com/agentscope-ai/agentscope/issues/4956) (issue report)

The report summary concerns a retrieved memory that did not appear in the input for the current turn. The timing of parallel operations is a troubleshooting hypothesis in this article. Check the request actually sent for that turn.

## Further reading

[Q15 · How do you check whether important information was lost after compacting message history?](./q15-context-compaction.md) · [Related chapter](/build/chapter-05.html) · [Back to the problem index](./index.md)
