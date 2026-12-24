---
description: "Take a sample with a known answer and use its ID to compare the source row, imported object, and scoring request. Verify that the evaluator received the correct reference before judging answer quality."
---

# The evaluation set has a reference answer. Why does the evaluator report a missing field?

[Engineering Problem Library](./index.md) / Q37 · Evaluation and regression testing · Simulated case

::: tip What to check first
Take a sample with a known answer and use its ID to compare the source row, imported object, and scoring request. Verify that the evaluator received the correct reference before judging answer quality.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [Sources](#sources)

## Symptoms

Sample t9 has a `ground_truth` value of “The cutoff is 18:00 on weekdays.” The importer renames it to `reference`, but the evaluator expects `ground_truth` in the request. The preview reads from the source file, so it always shows the answer. The actual scoring request contains only the prediction.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| The source file has a value, but the outbound request lacks the key | The importer or adapter omitted the field mapping | Declare required fields explicitly for each evaluator version and verify one row first |
| The key is present, but the value is empty or the wrong type | An empty cell, failed conversion, or incorrect row association | Verify the original value and type by sample ID and quarantine invalid rows |
| The format passes validation, but the reference conflicts with the current rules | The annotation or the applicable version is disputed | Retain the original annotation and evidence, assign a reviewer, and reevaluate after review |

## Solution

Have each evaluator declare the inputs it needs. If a scoring criterion requires a reference and none is provided, record it as unscored and give the specific reason. Do not block evaluations that do not require a reference. A generic truthiness check must not discard valid values such as numeric zero or Boolean false.

After fixing the mapping, rerun only the affected versions and samples and retain the original scoring batch. Report totals, valid scores, unscored cases, and disputed cases together so that cleaning the data does not make the pass rate appear to rise.

## Verification {#verify}

Prepare three rows and deliberately shuffle the response order. For the valid row, verify that the evaluator received the original reference exactly. Do not send the empty row to an evaluator that requires a reference, and send the disputed row to the manual review queue. Then submit a wrong prediction for the valid row and confirm that the evaluator returns a valid fail result.

**Acceptance criteria:** Return a valid score when the field is valid and the reference is undisputed. When the field is missing, record the item as unscored and give the reason. When the reference is disputed, suspend the affected scoring criterion and send it for manual review.

## Sources {#sources}

[Microsoft Agent Framework #10742](https://github.com/microsoft/agent-framework/issues/10742) (bug report)

The report concerns a reference-answer field not being passed as required by the selected evaluator. The field names in this example represent only one test contract.

## Further reading

[Q61 · Verify the reference answer itself](./q61-reference-evidence.md) · [Q40 · Why does the evaluation show a pass when the evaluator errors out?](./q40-evaluator-errors.md) · [Related chapter](/optimization/chapter-21.html) · [Back to the problem index](./index.md)
