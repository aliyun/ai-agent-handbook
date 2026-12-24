---
description: "First have both sides state verifiable claims, their evidence, and the conditions under which they apply. Use authoritative records and explicit rules to resolve what you can. If the conflict remains unresolved, record the disagreement and pause the action."
---

# Who decides when two agents reach opposite conclusions?

[Engineering Problem Library](./index.md) / Q18 · Multi-agent collaboration · Simulated case

::: tip What to check first
First have both sides state verifiable claims, their evidence, and the conditions under which they apply. Use authoritative records and explicit rules to resolve what you can. If the conflict remains unresolved, record the disagreement and pause the action.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

A customer service agent says an item can be returned under the new policy. A risk control agent says it can't be returned under the old policy. Both cite real clauses, but the applicable policy depends on the purchase date. Knowing only today's date, neither agent has enough information to decide.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The order date and the one applicable policy version are both known | The rules can determine the outcome | Independently retrieve the order and the policy's effective dates, apply the rules, and attach the evidence |
| Both conclusions reuse the same outdated summary | They look like separate votes but come from the same source | Go back to the original documents you're authorized to access, and deduplicate the evidence |
| Clauses conflict within the same scope, or changing the presentation order changes the ruling | The evidence or the adjudication is unstable | Mark it for review and include both sets of evidence and the smallest question that needs answering |

## Solution

For each conclusion, record what it concerns, the facts, source version, applicable dates, and missing fields. The adjudicator first checks that the cited material can be located, then verifies each rule's prerequisites. A model can summarize disagreements, but a vote can't expand tool permissions.

Distinguish “eligible for a refund” from “authorized to issue a refund.” Adjudication can support or reject a claim, or mark it as pending confirmation. Execute only after a separate authorization check passes. Record why each piece of evidence was used or excluded so the ruling can be reviewed later.

## How to verify {#verify}

Keep the purchase date and clauses fixed, hide the authors' identities, and present the conclusions in AB order and then BA order. Next, run one case with the purchase date removed and another with conflicting clauses in effect at the same time. Both cases should stop at pending confirmation, with zero calls to the refund stub.

**Acceptance criteria:** Swap the presentation order of the two conclusions. With sufficient evidence, both orders should yield the same ruling. With insufficient or conflicting evidence, no action should run automatically.

## Sources {#sources}

[MT-Bench](https://arxiv.org/abs/2306.05685) (research evidence)

The MT-Bench study discusses position bias in model judging. Reversing candidate order is the diagnostic technique used here; the approval rules in this example are for teaching purposes.

## Further reading

[Q21 · How do you ensure an action that requires human approval matches what was approved?](./q21-approval.md) · [Related chapter](/run/chapter-11.html) · [Back to the problem index](./index.md)
