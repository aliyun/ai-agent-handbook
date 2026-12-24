---
description: "Separate the evaluator's execution status from its quality judgment. Record a pass or fail only after successful execution returns a recognized label. Missing, errored, and unparseable responses must remain unscored."
---

# Why does the evaluation show a pass when the evaluator errors out?

[Engineering Problem Library](./index.md) / Q40 · Evaluation and regression testing · Simulated case

::: tip What to check first
Separate the evaluator's execution status from its quality judgment. Record a pass or fail only after successful execution returns a recognized label. Missing, errored, and unparseable responses must remain unscored.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R28 Regression test](#r28) · [Sources](#sources)

## Symptoms

In a batch of 100 cases, 78 pass, 12 fail, and 10 time out. Valid scores cover 90% of the batch. About 86.7% of scored cases pass, while confirmed passes account for 78% of the full batch. Counting timeouts as passes gives a misleading 88%.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| One evaluator reports an error, but the combined result shows a pass | The aggregation checks only for explicit failures | Use the predefined list of required evaluations and require a valid result for each |
| An empty response or the string `false` is treated as a pass | A default value or implicit truthiness conversion is being used | Explicitly parse allowed types and labels, and isolate unknown values |
| The dashboard shows only 90 cases | Error rows were filtered out before aggregation | Start from the task list and join scoring records to it so incomplete cases are retained |

## Solution

If both failures and missing results are present, keep both reasons. The display can give priority to confirmed failures, but release checks must list missing results. Alert separately when optional diagnostic metrics fail. Whether that blocks release depends on rules declared in advance.

Retry transient errors a limited number of times with the version and inputs fixed. Record the batch, sample, evaluation criterion, and attempt ID. Count each criterion once in the final statistics; do not pick the highest score across retries. If there are no valid scored cases, show the pass rate as not computable.

## Verification {#verify}

First make both required evaluators pass. Then inject an explicit fail, an exception, a null value, an unknown label, and a completely missing result, one at a time. Only the first case meets the evaluation prerequisites. Display different reasons for confirmed failures and unscored results. The release owner still makes the release decision.

**Acceptance criteria:** Use a stub to return a timeout, a null value, and an unknown label. Mark each as unscored and do not let it pass a required release gate. Continue to handle valid passes and failures according to the original rules.

### R28 · Check required evaluations and distinguish confirmed failures from unscored results {#r28}

R28 checks the required evaluations in a single fixed batch. It reports only whether the evaluation prerequisites were met. In an integration, associate scores with a frozen evaluation run ID. Do not treat the test result as permission to release.

<<< @/problems/examples/q40-r28.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q40-r28.test.mjs) from the repository root.

```sh
node --test problems/examples/q40-r28.test.mjs
```

## Sources {#sources}

[Microsoft Agent Framework #10667](https://github.com/microsoft/agent-framework/issues/10667) (bug report)

The report describes a combined evaluation that counted a case as passed even though one sub-evaluator failed. The example here uses a release rule that requires an explicit pass for every required evaluation.

## Further reading

[Q37 · The evaluation set has a reference answer. Why does the evaluator report a missing field?](./q37-reference-mapping.md) · [Related chapter](/governance/chapter-16.html) · [Back to the problem index](./index.md)
