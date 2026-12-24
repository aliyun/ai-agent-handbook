---
description: Use runtime load records, tool attempts, and structured receipts from a trusted adapter to confirm whether a specific Skill version queried the target service.
---

# How can you prove that a new Skill was actually invoked?

[Engineering Problem Library](./index.md) / Q46 · Agent self-evolution · Simulated case

::: tip Verify loading, execution, and impact separately
First, identify the Skill version actually loaded in the run. Then trace the action and receipt to the same invocation. To determine whether the new version improved outcomes, compare it with runs using the old version or with the Skill disabled.
:::

[Solution](#decision) · [R16 Regression test](#r16) · [C11 Checklist](#c11)

## Symptoms

The on-call team updated its alert triage Skill. Version 3 says, “When diagnosing a rise in the cart error rate, check recent deployments first.” The agent replies, “I checked recent deployments,” but the team cannot find a matching query on the deployment platform.

## Minimal reproduction

Select run R7, service cart, Skill `triage@v3`, and invocation I8. Specify the time window for the deployment records to query. As each record is added, decide what you can conclude.

| Evidence added | What it confirms | What is still missing |
| --- | --- | --- |
| The final reply says recent deployments were checked | The model made that claim | Runtime records |
| v3 was loaded with invocation ID I8 | The specified version was loaded | Whether a query was started |
| I8 starts a query with attempt ID L2 | The invocation started querying cart for the specified time window | Whether the query succeeded |
| A trusted adapter records success and supplies structured receipt D9, bound to R7, I8, cart, the time window, and L2 | This query succeeded | Whether the result informed the diagnosis and whether the diagnosis was correct |

If L2 only has a start event, report “started” and no more. Even if an end event is marked successful, a receipt copied from a different run, service, time window, or attempt does not confirm that this query succeeded.

## Root cause

The list of available Skills, the instructions actually loaded, and individual tool calls are three distinct records. A general troubleshooting workflow might also query deployments. If the adapter does not record which Skill invocation initiated the action, the tool name alone cannot tell you whether to credit v3.

## Common pitfall

Do not assume every Skill is a function with its own entry point. An instruction-only Skill may simply add text to the context. In that case, you can record whether the instructions were loaded and whether the behavior that followed matched them. If there is no direct link, report “Loaded; matching behavior observed; source undetermined.”

::: details Try it · If the agent also checked deployments with the Skill disabled, does that mean v3 never ran?
No. A complete receipt in the original run still proves that its invocation performed the query. The control group also queries deployments, so the presence of a query alone does not tell you how much v3 improved the outcome. You can go on to compare how often the right service was queried and how often the diagnosis attributed the error to the wrong cause.
:::

## Solution {#decision}

1. Assign an invocation ID to each explicit Skill invocation and record the immutable version actually resolved, the run ID, and the target service. Use sequence numbers assigned by the runtime, not log arrival order.
2. The executor passes the invocation context and query window to a trusted adapter. The adapter records the start, end, and outcome, and assigns each tool attempt its own ID (`call`). The structured receipt has its own ID and binds together the run (`run`), Skill invocation (`invocation`), target service, query window, and tool attempt ID. The receipt must come from the trusted adapter. Do not extract it from the model reply or fill it in from the enclosing event.
3. Compare the start and end events and verify the fields bound to the receipt. The window covers the deployment records being queried, not the log timestamps. A successful query does not make the diagnosis correct; check which deployment records the diagnosis used. If there were no deployments, do not invent one as the cause of the incident.
4. Prepare three types of alert: “just deployed,” “no recent deployment,” and “a related service deployed.” Hold the model, tool snapshots, and budget fixed across three groups: Skill disabled, old version, and new version. Record how often the correct service is checked first, how often the cause is misattributed, and how long triage takes. Use the disabled group to estimate the Skill's contribution and the old-version group to see whether the update improved behavior. If differences are unstable, run more trials before deciding whether to roll it out.

## Example code

Inputs must come from a trusted runtime and adapter. The function checks only that the fields are bound correctly; it does not authenticate the source. Check one attempt chain at a time: load, start, and end. Upstream logic separates retries into independent attempts. Each chain contains only the matching start and end events and the associated load record. `started` means only the start was observed. `inconsistent` means a step is missing, attempts were mixed, the order conflicts, or fields do not match. `confirmed` means only that this query succeeded. It does not prove that the agent followed the Skill, the model used the query result, or the business task succeeded.

<<< @/problems/examples/q46-r16.test.mjs#skill{js}

## How to verify

### R16 · Regression test {#r16}

From the repository root, run the test with Node.js 22 or later.

```bash
node --test problems/examples/q46-r16.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q46-r16.test.mjs)

Expect **6 tests to pass**. They cover out-of-order events, reply-only or partial evidence, end events borrowed from another context, matching outer events with a mismatched receipt (run, invocation, service, window, or attempt), failed attempts or missing valid receipts, and attempt chains with missing, duplicate, or conflicting steps. The tests use simulated events. They do not execute a real Skill or assess whether the agent used it or whether the business task succeeded.

### C11 · Skill invocation checklist {#c11}

```text
- [ ] Distinguish a configured Skill, a loaded Skill, a started action, and a received success receipt.
- [ ] Take the version from the actual load record and the invocation ID from the trusted runtime.
- [ ] Bind tool events and trusted receipts to the same run, Skill invocation, service, window, and attempt. Verify retries separately.
- [ ] State the attribution limit when an instruction-only Skill cannot be linked directly to the action.
- [ ] Compare the disabled, old, and new versions on the same alerts. Record query success rates and diagnostic quality separately.
```

## Further reading

See [Chapter 23 §23.3: Connect lessons to an agent and verify retrieval yourself](/optimization/chapter-23.html#_23-3-把经验接入-agent-并亲自验证一次召回). To find calls across services, see [Q26 · Reconstruct the trace](./q26-trace.md#decision). To keep comparison conditions fixed, see [Q41 · Replay failures](./q41-replay.md#decision).
