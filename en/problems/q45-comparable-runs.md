---
description: "Keep the old implementation and environment. First, run a calibration set in both environments with the implementation unchanged. Check that the inputs, actual requests, tool responses, and scoring rules are still equivalent."
---

# How can you tell whether two runs are comparable after changing the SDK or evaluation environment?

[Engineering Problem Library](./index.md) / Q45 · Evaluation and regression · Simulated case

::: tip What to check first
Keep the old implementation and environment. First, run a calibration set in both environments with the implementation unchanged. Check that the inputs, actual requests, tool responses, and scoring rules are still equivalent.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C25 Checklist](#c25) · [Sources](#sources)

## Symptoms

The old version passes 84/100 in environment E1, and the new version passes 90/100 in E2. Running the old version in E2 yields 89/100. Five of the six net additional passes appear without changing the candidate, so you cannot credit all six to the new version.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The same predictions file gets different scores with a different scorer | Scoring rules have drifted | Freeze the predictions first, then review parsing, thresholds, missing values, and the denominator |
| The same configuration file produces different requests | SDK defaults or copy logic have changed | Log the actual model version, tool declarations, and inference settings with sensitive information redacted |
| Identical requests yield substantially different observations | Dependencies have drifted or the model is nondeterministic | Hold tool stubs and data snapshots fixed, repeat paired runs, and report variability |

## Solution

In the full design, run both the old and new versions in E1 and E2. If the new version passes 85/100 in E1, the observed gain is just one pass in each environment. Also list which cases improved and which regressed. Totals alone cannot show whether the difference is stable, much less what caused it.

Keep a run manifest that lets you recreate each run. Record dependency locks, container versions, sample revisions, actual configuration, tool snapshots, the scorer, the budget, and the trials. If the old service is unavailable, rebuild the baseline in the new environment and mark any historical results you cannot align as reference only.

## How to verify {#verify}

Keep the raw predictions for the fixed calibration cases unchanged and raise only the pass threshold from 0.7 to 0.8. A sample scoring 0.75 should change from pass to fail. The comparison report should flag the change in scoring rules first. Restore the threshold before comparing the candidates.

**Acceptance criteria:** When the only change is an environmental factor that alters the scoring rules, mark the runs as not directly comparable. Restore the controlled conditions, rerun the evaluation, and list any differences that remain unexplained separately.

### C25 · Checklist {#c25}

- The execution environment and actual outbound configuration are traceable.
- The calibration set and dependency snapshots are fixed.
- Denominators, thresholds, and error handling rules are consistent.
- Combinations that cannot be recreated are marked as missing, not scored as zero.

## Sources {#sources}

[AI Agents That Matter](https://arxiv.org/abs/2407.01502) (research basis) · [Google ADK #8418](https://github.com/google/adk-python/issues/8418) (related case)

The evaluation research discusses comparability. The issue report concerns effective configuration being omitted when copying an agent. The crossed runs here distinguish candidate changes from environment changes.

## Further reading

[Q40 · Why does an evaluation still report a pass when the scorer errors?](./q40-evaluator-errors.md) · [Related chapter](/optimization/chapter-22.html) · [Back to the problem index](./index.md)
