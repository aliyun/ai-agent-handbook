---
description: "The public Sage records in Q47 lack an independent-attempt group with the same budget, so they cannot establish whether feedback is more effective. Compare two search strategies on equal budgets: one uses feedback to change the next attempt, and the other generates candidates independently before selecting among them."
---

# Does iterative feedback outperform independent attempts on the same budget?

[Engineering Problem Library](./index.md) / Q48 · Skills and self-evolution · Simulated case

::: tip What to check first
The public Sage records in Q47 lack an independent-attempt group with the same budget, so they cannot establish whether feedback is more effective. Compare two search strategies on equal budgets: one uses feedback to change the next attempt, and the other generates candidates independently before selecting among them.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

Consider a simulated experiment. The original strategy passes 9 of 16 held-out tasks. The feedback group spends 100 units: 60 on generation, 25 on feedback, and 15 on selection. It passes 11 tasks. The independent group also spends 100 units: 85 on generation and 15 on selection. It passes 12 tasks. Outperforming the original strategy is not enough to conclude that feedback is the better approach.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| One group can generate multiple times, but the other gets only one attempt | The groups have different search opportunities | Keep the single-attempt baseline and add a control that generates candidates independently and then selects among them |
| The feedback group's costs exclude review or calls to a stronger model | The groups count different costs | For each attempt, account for calls, feedback, selection, tool use, and failures |
| Candidate selection used answers from the held-out set | The final evaluation is contaminated | Freeze the candidates again and evaluate on a held-out set that was not used for selection |

## Solution

Declare the budget unit, stopping conditions, and selection rules in advance. Use the same initial strategy, model pool, development set, and review criteria for both groups. The independent group's generator cannot see previous traces; the feedback group can read about the errors from its last attempt. Disclose review budgets and call counts as well. Equal numbers of rounds do not establish equal budgets.

Repeat the entire search using the same schedule of random seeds. Freeze one candidate per run before evaluating it with the same inference budget. Report development cost, per-task deployment cost, pass counts, critical regressions, and variability separately. The example differs by just one task, which is not enough to draw a general conclusion.

## How to verify {#verify}

Raise the feedback cost from 25 to 40. With other costs unchanged, the feedback group spends 115 in total, so flag the comparison as having unequal budgets. Once budgets are equal again, check that every candidate selection took place strictly before the final evaluation.

**Acceptance criteria:** Record actual costs, pass rates, critical regressions, and trials for each group. Confirm that the two search strategies use the same rules for counting costs. Without an equal-budget independent control, do not conclude that either strategy is better.

## Sources {#sources}

[Proposal #40](https://github.com/aliyun/ai-agent-handbook/issues/40) (topic proposal) · [Retail task records](https://github.com/ZHangZHengEric/Sage/blob/8e198f4627317aabfa6c7318dd9d8edd4357dfd0/docs/assets/benchmarks/tau-retail-rsi.json) (comparison context) · [AI Agents That Matter](https://arxiv.org/abs/2407.01502) (research basis)

The handbook proposal calls for an equal-budget comparison. The public Sage records can be used to check paired regressions, but they lack an equal-budget independent-attempt group. All figures used here to illustrate the experimental design are simulated.

## Further reading

[Q47 · Should you release when the overall success rate rises but critical scenarios regress?](./q47-release-regressions.md) · [Related chapter](/optimization/chapter-23.html) · [Back to the problem index](./index.md)
