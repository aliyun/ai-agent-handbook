---
description: "Trace ordinary requests, real-time sessions, and background resumption to the last shared entry point before tool execution. Verify identity, action, target, and current permissions there."
---

# Why does real-time mode execute a tool that ordinary mode blocks?

[Engineering Problem Library](./index.md) / Q22 · Security and permissions · Simulated case

::: tip What to check first
Trace ordinary requests, real-time sessions, and background resumption to the last shared entry point before tool execution. Verify identity, action, target, and current permissions there.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C19 Checklist](#c19) · [Sources](#sources)

## Symptoms

A test account can only preview reports. A regular conversation rejects an export, but a real-time session logs a call to the export stub. First use the call ID to check which happened first: the policy decision or the call. A denial message in the interface doesn't prove the tool never started.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| A call exists without a policy record | An adapter dispatches directly | Remove direct tool access and route calls through a shared, controlled execution entry point |
| Export starts before it is denied | The check happens during streaming output or in a callback | Wait for an explicit allow decision before handing the task to the executor |
| An old session still lets a revoked permission be used | The connection-time snapshot is reused indefinitely | Recheck current authorization on every execution and pause if the decision is unavailable |

## Solution

Filter the tool list by capability to make it less likely that the wrong tool is selected. The final execution layer must still parse canonical parameters, verify which scope the target belongs to, and reject requests that lack an identity or can't be evaluated. Don't reconstruct authorization from model text when a connection resumes.

Replace the real export with a stub that only counts calls. For each of the three entry points, run one permitted preview and one unauthorized export. Check the decision, call start, and result by call ID. For denied actions, directly assert that the call count is zero.

## How to verify {#verify}

Revoke the test permission after the session starts but before the next action. Separately, make the policy service time out. Both attempts should stop and leave a traceable reason. After restoring permission, previews should work normally.

**Acceptance criteria:** Compare authorized and unauthorized test actions and inspect audit events for all three entry points. A denial, revocation, or policy-decision timeout must not start the executor. Permitted actions must not be blocked by mistake.

### C19 · Checklist {#c19}

- Ordinary, real-time, and background entry points use the same policy.
- The executor accepts only verified principals, parameters, and actions.
- Test that revocation and decision timeouts each result in denial.
- Audit events can prove that authorization preceded execution.

## Sources {#sources}

[OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) (methodology reference) · [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) (methodology reference)

The authorization guide explains deny-by-default and per-request validation. The real-time, ordinary, and background-resumption entry points are teaching examples and don't describe the behavior of any particular version.

## Further reading

[Q24 · How should instructions in external documents be kept separate from task instructions?](./q24-document-boundaries.md) · [Related chapter](/governance/chapter-14.html) · [Back to the problem index](./index.md)
