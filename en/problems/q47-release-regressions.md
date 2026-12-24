---
description: "If a task marked in advance as one that must not regress goes from passing to failing, pause the full rollout. Show both the net gain in passes and the individual regressions before deciding whether to fix the issue, limit the rollout, or run more checks."
---

# Should you release when the overall success rate rises but critical scenarios regress?

[Engineering Problem Library](./index.md) / Q47 · Deployment and release · Recalculation from public records

::: tip What to check first
If a task marked in advance as one that must not regress goes from passing to failing, pause the full rollout. Show both the net gain in passes and the individual regressions before deciding whether to fix the issue, limit the rollout, or run more checks.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [R29 Regression test](#r29) · [C26 Checklist](#c26) · [Sources](#sources)

## Recalculation from public records

The public Sage retail sample contains 40 tasks with 4 trials per task. Pair the `test-baseline` and `test-candidate` records by `task`, `trial`, and `seed`, and count `reward` equal to 1 as a pass. The baseline passes 120/160 and the candidate passes 133/160. The trial pass rate rises from 75% to 83.125%; this is not the success rate across the 40 individual tasks.

## Comparison by trial {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Both versions pass in 105 pairs; only the candidate passes in 28 | The candidate passes in 133 pairs in total | Check whether the new passes are concentrated in a few tasks |
| The baseline passes but the candidate fails in 15 pairs | The net gain of 13 hides individual regressions | Group regressions by task and show separately that task 60 dropped from 4/4 to 0/4 |
| Neither version passes in 12 pairs | Existing problems remain unresolved | Keep these cases in the backlog; do not count them as regressions introduced by the new version |

## Solution

Before looking at the results, freeze the trial manifest, critical tasks, minimum passing criteria, acceptable variability, and rules for missing measurements. Check each set of records independently against the same trial manifest; checking only that the two sets match each other is not enough. If task 60 is critical, the example gate should block the release. If tasks were not classified in advance, review the business impact and traces, then use independent verification to decide. Do not add or remove critical tasks on the basis of results you have already seen.

When a prompt changes, keep the previous failures, nearby boundary cases, and normal controls. Hold tool responses fixed and rerun both versions. List changes case by case and identify the first step that diverges. Four attempts at the same task are not four independent business scenarios. This exploratory record involved tuning with a stronger model and a transport fix; it cannot establish on its own what caused the gains.

## How to verify {#verify}

Download the JSON at the pinned revision in the source, read `measurements`, and group by `phase`. Confirm there are 320 records and 160 unique pairs, with one record from each group per pair. Check that 105 + 28 + 15 + 12 = 160, then filter for the four pairs whose `task` is the string `'60'`. When testing the release gate, validate against an independent trial manifest. Delete one record from one group, or delete the same scheduled trial from both groups. The report should block release in either case.

**Acceptance criteria:** Test the gate with paired results that show a net gain in passes but a regression in a critical case. The report should list the regressions and block release; passing controls should be unaffected.

### Q44 · How can you confirm that an old problem does not recur after fixing a prompt?

Rerun the fixed cases and normal controls under the same evaluation rules, and show any regressions introduced by the prompt change case by case.

### R29 · Build a 2×2 table from paired trials and block release on missing measurements or critical regressions {#r29}

R29 uses five fictional trials to verify trial coverage, critical-task regressions, and the minimum pass count. It does not reproduce the Sage experiment. Clearing the example gate does not authorize a release.

<<< @/problems/examples/q47-r29.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q47-r29.test.mjs) from the repository root.

```sh
node --test problems/examples/q47-r29.test.mjs
```

### C26 · Checklist {#c26}

- Define critical tasks and thresholds before looking at results.
- Check for missing trials, duplicates, and regressions trial by trial.
- Rerun fixed cases alongside normal controls.
- Decide how to handle critical regressions and have a rollback plan.

## Sources {#sources}

[Retail task records](https://github.com/ZHangZHengEric/Sage/blob/8e198f4627317aabfa6c7318dd9d8edd4357dfd0/docs/assets/benchmarks/tau-retail-rsi.json) (research basis) · [Proposal #40](https://github.com/aliyun/ai-agent-handbook/issues/40) (topic proposal) · [OpenAI](https://openai.com/index/expanding-on-sycophancy/) (postmortem reference)

The four counts above were recalculated from `measurements` at a pinned Sage commit. They cover an exploratory subset, not official leaderboard results. The original report did not meet its internal target for consistent success. The community proposal and public postmortem provide context for the exercise and the decision. Treating task 60 as critical is a teaching assumption in this article, not Sage's business classification for the task.

## Further reading

[Q48 · Does iterative feedback outperform independent attempts on the same budget?](./q48-equal-budget.md) · [Related chapter](/optimization/chapter-23.html) · [Back to the problem index](./index.md)
