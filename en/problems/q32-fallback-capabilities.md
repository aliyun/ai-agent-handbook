---
description: "First check whether it is safe to retry the step, then filter fallback routes by the required capabilities. Rebuild the request from the original task instead of reusing an object modified by the primary model's adapter."
---

# The primary model timed out. Can the fallback model use tools and read images?

[Engineering Problem Library](./index.md) / Q32 · Cost and model routing · Simulated case

::: tip What to check first
First check whether it is safe to retry the step, then filter fallback routes by the required capabilities. Rebuild the request from the original task instead of reusing an object modified by the primary model's adapter.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C23 Checklist](#c23) · [Sources](#sources)

## Symptoms

A user uploads an expense receipt and asks the agent to read the receipt number and call a read-only verification tool. The primary model times out. The fallback API supports chat, but the configured route cannot accept images. If you retry with the image removed, the model can only guess the receipt number.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| The request sends `tool_choice` without `tools` | The two requests shared mutable arguments | Re-encode the request from the unmodified canonical input and validate that the two fields are sent together |
| An image becomes a filename or plain string | The adapter or model lacks the needed capability | Use a verified route that supports media; if none can meet the requirements, explicitly hand off to a person |
| A write may already have been submitted before the timeout | Switching models cannot resolve uncertainty about the write outcome | Check for a write receipt using the original business ID before letting the fallback proceed; do not let it repeat the write |

## Solution

Declare the required capabilities for each step, such as where media must appear, how tool selection works, structured output, the minimum context size, and what data may be processed. Verify both the model and the actual integration layer for each candidate route. Subtract time already spent waiting and reserve time to wrap up when calculating the remaining budget.

For step-level routing, keep the original requirements, expected route, actual route, reasons for excluding candidates, and the actual request fields in the same test record. A plain-text summary can go to a lightweight model. Verifying an original image requires both the image and the tool; a cheaper route must not discard the evidence.

## Verification {#verify}

Have the primary model stub modify its own tool list and then time out. Try three fallback configurations: one with all the required capabilities, one without image support, and one with no remaining budget. Only the first should send a second request containing the original image and the tool declarations.

**Acceptance criteria:** Simulate a primary model timeout in an isolated environment. A compatible fallback can take over within the remaining budget. If a required capability is missing, stop explicitly or hand off to a person. Do not silently drop fields or repeat writes.

### Q33 · How do you verify routing decisions when switching models at each step?

For each type of step, compare the expected policy with the route actually taken. Do not fall back when required capabilities are missing. In a compatible control case, switch according to policy.

### C23 · Checklist {#c23}

- Declare required capabilities and permitted data for each step.
- Build each route's request independently.
- Reconcile external operations that may have occurred before the timeout.
- Define what to do if the remaining budget or a required capability is missing.

## Sources {#sources}

[LiteLLM #24764](https://github.com/BerriAI/litellm/issues/24764) (bug report) · [Microsoft Agent Framework #10772](https://github.com/microsoft/agent-framework/issues/10772) (related case)

The source summaries point to tool argument problems in a fallback path and missing multimodal attachments, respectively. Reusing arguments after a timeout is a test scenario introduced here. Inspect the fallback request that actually goes out.

## Further reading

[Q51 · Why wasn't the tool call in the streaming response executed?](./q51-stream-assembly.md) · [Related chapter](/run/chapter-09/overview.html) · [Back to the problem index](./index.md)
