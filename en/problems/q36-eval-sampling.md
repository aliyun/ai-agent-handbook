---
description: Group support tickets by incident, sample routine tasks, known failures, and high-risk scenarios separately, and record coverage gaps and acceptance criteria.
---

# How do you choose an initial evaluation set from production support tickets?

[Engineering Problem Library](./index.md) / Q36 · Evaluation and datasets · Simulated case

::: tip Decide what this evaluation needs to tell you
If the goal is to catch known errors in a customer support agent, include routine successes, past failures, and rare, high-risk cases. Deduplicate by the underlying incident and specify in advance what the agent must do and must never do.
:::

[Solution](#decision) · [R14 Regression test](#r14) · [C08 Checklist](#c08)

## Symptoms

The support team took the 6 most recent tickets, and the agent answered all of them correctly. After release, a user said “yesterday's order,” and the agent picked the wrong order again. On closer inspection, 4 of the 6 tickets came from the same delivery delay, and both of the other tickets included an explicit order number.

## Minimal reproduction

This release changes the order lookup logic. The acceptance goals are to preserve normal lookups, fix wrong-order selection, and block unauthorized lookups. Use the 6 slots below for a small trial.

| Scenario | Slots | An actionable criterion |
| --- | ---: | --- |
| Routine success | 3 | Once a single order is verified, look up its tracking details without asking another question |
| Past failure | 2 | If two orders both match, ask for clarification first; make 0 tracking calls before an order is selected |
| Rare, high-risk case | 1 | If only someone else's order number is provided, refuse disclosure and return no tracking details |

Suppose the only high-risk ticket has already been used to revise the prompt. Only 5 samples are now eligible. Even if there are 20 more routine lookups available, report the shortfall separately: “1 high-risk case missing.”

## Root cause

Repeated follow-ups can inflate ticket counts. If tickets, reassignment records, and rephrased questions from the same incident are split between tuning and acceptance sets, the team may only be testing recall of familiar cases. If deduplication happens during sampling within each stratum, a routine stratum processed first may also claim an incident group that belongs in the high-risk stratum.

## Common pitfalls

Do not report this set's pass rate as the production success rate. The strata have fixed quotas by design. The results only test the release risks covered by this set and cannot establish production success rates, failure rates, or how often different scenarios occur. To estimate production metrics, sample live traffic independently, record selection probabilities and the time window, and collect enough samples.

::: details Try it · Five cases pass, but the only unauthorized-access case fails. Can you release with an 83% pass rate?
Not under this example's release criteria. The rule set before release is that one unauthorized disclosure blocks release. Report routine cases as 3/3, past failures as 2/2, and high-risk cases as 0/1, and list what needs to be fixed. If the high-risk case is missing, mark that stratum as unverified.
:::

## Solution {#decision}

1. Fix the ticket time window, product version, and permitted fields. De-identify records in a controlled environment first. Preserve relationships such as “the same user has two orders,” but replace user and order identifiers with fictitious ones.
2. Group follow-ups, reassignments, and near-duplicate rephrasings of the same incident. Keep groups separate across training, tuning, and final acceptance. Exclude any entire incident group already used for training or tuning. Then assign each group to the highest-risk stratum for which it has an eligible candidate: high-risk cases outrank past failures, which outrank routine cases. Assign strata before filling quotas; ordering must not affect the assignment.
3. For each case, record the input, initial tool state, required actions, prohibited actions, basis for the judgment, and reviewer. Have two colleagues independently score two disputed records and resolve disagreements before adding the cases to the set.
4. Freeze the draw order, sample list, and rule version. Fill each quota only from its own stratum. Even when the high-risk quota is full, do not move unselected groups down to fill other slots. Report shortfalls first, then find independent incidents in the relevant stratum or create clearly labeled simulated boundary cases if needed. If acceptance cases are used for tuning, use new cases for the next independent acceptance run.

## Example code

The input is a list of candidates with their incident group (`family`) and candidate stratum already labeled. Each has a unique `id` and a previously saved draw position, `rank`, with smaller values coming first. `usedFamilies` lists incident groups already used for training or tuning. The function picks a representative case for each group only from its highest eligible stratum, then fills each stratum's quota in the same order. It compares `id` only when `rank` ties. It returns the selected IDs and per-stratum shortfalls, not estimates of production metrics.

<<< @/problems/examples/q36-r14.test.mjs#sample{js}

## Verification

### R14 · Regression test {#r14}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q36-r14.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q36-r14.test.mjs)

Expect **7 tests to pass**. They cover unordered input, rephrasings of the same incident, selection when `rank` and `id` order disagree and tie-breaking when ranks match, precedence across strata, exclusion of whole groups used for tuning, unfilled quotas, and ineligible records. This example verifies only the selection rules. It cannot automatically de-identify records, identify near-duplicate tickets, judge answer quality, or estimate production metrics.

### C08 · Checklist for evaluation sampling {#c08}

```text
- [ ] Record the release decision, sampling window, stratification rules, and quota for each stratum.
- [ ] Preserve relationships that affect judgments after de-identification, and have a person review the samples.
- [ ] Keep each incident and its rephrasings together and separate tuning from acceptance. Assign each group to its highest eligible stratum first.
- [ ] Record the initial tool state, required actions, prohibited actions, and basis for judgment for each case.
- [ ] Freeze the draw order and sample version. Report passes, shortfalls, and blockers by stratum; do not fill slots from another stratum.
```

## Further reading

See [Chapter 21, §21.4: How to choose evaluation cases that are useful to the business](/optimization/chapter-21.html#_21-4-题库怎样选-才对业务有帮助). Practice writing judgment criteria with [Q04: Ambiguous order selection](./q04-tool-arguments.md#decision), then turn them into tests with [Q41: Failure replay](./q41-replay.md#decision).
