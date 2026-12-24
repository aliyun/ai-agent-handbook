---
description: "Contain harm that is still growing. Compare user impact, whether the problem is ongoing, whether the damage is reversible, and available mitigations in one table before ordering the fixes."
---

# When several problems occur at once, which should you fix first?

[Engineering Problem Library](./index.md) / Q43 · Evaluation and regression testing · Simulated case

::: tip What to check first
Contain harm that is still growing. Compare user impact, whether the problem is ongoing, whether the damage is reversible, and available mitigations in one table before ordering the fixes.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C24 Checklist](#c24) · [Sources](#sources)

## Symptoms

The on-call responder gets three kinds of alerts at once. There are 7 orders suspected of shipping twice, 300 slow retrieval requests, and 2,000 missing debug spans. Duplicate shipments are still increasing, and pausing automatic shipping would not affect order lookups. The largest alert count does not indicate the most urgent business risk.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| High-impact writes are still occurring | New harm occurs every minute | Pause the affected automatic writes while preserving read-only reconciliation and manual takeover |
| Retrieval slows as retries increase | Retries may consume more of the available capacity | Limit retries and concurrency, and watch queue length and eventual success rate |
| Missing traces make it hard to confirm containment | The observability failure also affects decisions | Restore essential business counters in parallel and temporarily use downstream receipts to verify containment |

## Solution

Assign one person to maintain the incident timeline. Group alerts by when the anomaly first appeared, version, region, and affected entities. If several alerts share a change, coordinate the response, but do not assume one rollback will resolve all of them before verifying that it does.

Define a clear recovery signal for each issue. After duplicate shipments stop, still reconcile the original 7 orders individually. For retrieval, check tail latency and success rate under comparable traffic. For observability, compare against business counters to check for gaps. Restore traffic gradually and agree on when to pause it again.

## Verification {#verify}

Change the exercise so shipping has already been paused and the retrieval failure is spreading. Ask the on-call responder to reorder the actions and explain what can happen in parallel, who will take over, and what evidence is sufficient to re-enable writes.

**Acceptance criteria:** Use a de-identified incident list to review the order of actions. Contain issues that are still causing irreversible harm first. Even when issues are grouped, be able to explain each one's impact, mitigation, and recovery criteria separately.

### C24 · Checklist {#c24}

- Identify what is affected, how long it has been affected, and how quickly new cases are appearing.
- Have a reversible way to pause high-impact paths.
- Assign an owner and define a recovery signal for every failure.
- Verify containment of new harm separately from reconciliation of past harm.

## Sources {#sources}

[Google SRE](https://sre.google/resources/practices-and-processes/incident-management-guide/) (method reference) · [Anthropic](https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues) (postmortem reference)

The incident response guide and the postmortem on multiple issues inform the troubleshooting approach. The business priorities in this example are illustrative. In practice, prioritize according to the scope of impact and the incident response plan.

## Further reading

[Q26 · How do you reconstruct a complete trace for a request that spans multiple agents?](./q26-trace.md) · [Related chapter](/optimization/chapter-22.html) · [Back to the problem index](./index.md)
