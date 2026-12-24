---
description: Include rework, verification, and the cost of failures for the same batch of tasks, then calculate when the cost per successful task matches the baseline.
---

<script setup>
import CostExperiment from '../../.vitepress/theme/components/CostExperiment.vue'
</script>

# Does a cheaper model still lower the cost per successful task after rework?

[Engineering Problem Library](./index.md) / Q31 · Cost and performance · Simulated case

::: tip A lower bill can mean a higher cost per successful task
For the same 10 tickets, the bill drops from 100 to 90 points, but the number of tasks that pass acceptance drops from 10 to 8. The cost per successful task rises from 10 to 11.25 points, an increase of 12.5%.
:::

[Try the calculation](#experiment) · [Online experiment (Chinese only)](/challenges/04-efficiency/) · [R10 Regression test](#r10) · [C07 Checklist](#c07)

## Symptoms

A cheaper model handles the first pass, and a stronger model takes over when the result fails. The new approach looks cheaper per call, and the ledger shows a lower total for the tickets. Why does it cost more to deliver a result that passes acceptance?

## Minimal reproduction

Run both approaches on the same 10 support tickets, using identical input snapshots, acceptance rules, and deadlines. The table uses fictional cost points, includes inference and verification, and allows at most one round of rework.

| Route | Cost per ticket | Tickets | Passed acceptance | Total |
| --- | --- | ---: | ---: | ---: |
| Baseline: send directly to the stronger model | Inference 8 + verification 2 | 10 | 10 | 100 |
| Routed: cheaper model passes on the first try | Inference 2 + verification 2 | 5 | 5 | 20 |
| Routed: passes after rework | First pass 4 + stronger model 8 + second verification 2 | 3 | 3 | 42 |
| Routed: still fails after rework | First pass 4 + stronger model 8 + second verification 2 | 2 | 0 | 28 |

## Root cause

Routing changes both the numerator and the denominator. The first pass costs less, but rework and a second verification bring the routed bill to 90 points, and only 8 tasks pass acceptance. The baseline costs 100 ÷ 10 = 10 points per successful task; routing costs 90 ÷ 8 = 11.25 points.

## Common pitfalls

Dropping the two failed tickets gives 62 ÷ 8 = 7.75 points and omits the 28 points already paid. Counting two attempts as two tickets inflates the number of deliveries. Even if the cost per successful task does go down, that does not justify bypassing quality gates for critical scenarios.

## Solution

Before comparing, fix the original task IDs, inputs, acceptance criteria, and cutoff time. Keep one row per original task. For the numerator, attribute all actual spending to the corresponding tasks and count each charge once. Include tasks that failed, timed out, or are awaiting manual handling. For the denominator, count only unique tasks accepted by the business owner or an authorized reviewer before the cutoff. Pending tasks do not count as successes, but keep them in the original queue. If not all costs have been attributed, mark them as unsettled rather than treating them as zero.

### Try the calculation: When does routing break even? {#experiment}

Set the failure count to 0, then move the rework count from 5 to 6. Both sliders change only the routed approach; the baseline stays at 10 points per successful task.

<CostExperiment />

Let R be the number of tickets that need rework and F the number that still fail after rework. Every ticket costs 4 points initially, and each round of rework adds 10 points. The routed cost per successful task is **(40 + 10 × R) ÷ (10 − F)**. As long as at least one task succeeds, routing costs less than the baseline only when R + F is less than 6; it breaks even when the sum is 6. If every task fails, the cost per successful task cannot be calculated. This applies only to the prices and workflow in this simulation.

For example, with 4 tickets requiring rework and 1 failure, the cost per successful task is about 8.89 points. But the success rate is only 90%, below the 100% required in this example. In a real project, agree on thresholds for success rate, critical errors, and end-to-end tail latency in advance. Validate the routing rules on independent samples, then compare unit costs only among approaches that meet those thresholds.

## Example code

The calculator uses the function below. It takes costs settled in a common unit and acceptance outcomes as of the cutoff. It does not attribute charges from call-level bills or decide which results pass. Missing tasks, duplicate rows, or unknown tasks stop the calculation. Pending tasks do not count as successes, but their costs still count if cost attribution is complete.

<<< @/problems/examples/cost.mjs#cost{js}

## Verification

### R10 · Regression test {#r10}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q31-r10.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q31-r10.test.mjs) · [View the calculator function](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/cost.mjs)

Expect **5 tests to pass**, covering the baseline, the initial counterexample, all 66 valid count combinations, the set of tasks, and the cost fields. Removing the costs of failed tasks makes the initial counterexample fail. In the browser, set the rework count to 0 and reset. The sliders should return to 5 and 2, and the cost per successful task should return to 11.25 points.

### C07 · Checklist for cost per successful task {#c07}

```text
- [ ] Use the same original tasks, scenario mix, inputs, acceptance rules, and observation window.
- [ ] Count each task as a success at most once and retain costs for failures, timeouts, and tasks awaiting manual handling.
- [ ] Attribute each actual inference, verification, rework, and other expense without double-counting.
- [ ] If no task succeeds, report the cost per successful task as not computable, not zero.
- [ ] Check success rates, risks, and tail latency for critical scenarios. Do not substitute low cost for release criteria.
- [ ] Retest changes to routing rules on independent samples and retain a way to roll back.
```

## Further reading

See [Chapter 17, §17.1.3: Quality, reliability, cost, and safety guardrails](/optimization/chapter-17/overview.html#_17-1-3-设定优化目标-质量、可靠性、成本与安全护栏). The [cost optimization challenge (Chinese only)](/challenges/04-efficiency/) also covers batch queries, rule evaluation, and reworking only rejected items. It uses its own billing and scoring rules.
