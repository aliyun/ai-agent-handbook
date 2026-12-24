---
description: "Use the alert record to identify the entity and time window, then recompute the metric independently from observability data. Distinguish an incorrect reference value from insufficient evidence or an invalid sample."
---

# How can you tell if the reference answer in an evaluation dataset is wrong?

[Engineering Problem Library](./index.md) / Q61 · Evaluation and regression testing · Alibaba Cloud STAROps enterprise case

::: tip What to check first
Set the reference answer aside. Use the original alert to identify the service and time window, then recompute the metric independently from observability data. If the numbers disagree or the data is incomplete, pause the affected scoring criterion before changing the agent.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R34 regression test](#r34) · [Sources](#sources)

## Symptoms

While building an IT operations evaluation dataset, the STAROps team recorded an error rate of about **25%** in one reference answer. Manual review did not flag it. A tool checked five consecutive time windows and found **0** errors in each.

If the agent answers “No errors were observed,” grading against the original reference answer might mark that response wrong. When you see a discrepancy like this, don't change the prompt first.

Ask one more question: **How many requests were there during that period?** If data collection was complete and there were 200 requests with zero errors, the error rate was 0%. If there were no requests, the error rate cannot be calculated. The original case does not disclose the total request count, so it does not establish the error rate. These two examples only illustrate how to interpret the counts.

## Troubleshooting steps {#decision}

| What to check first | What you might find | What to do |
| --- | --- | --- |
| The reference value received by the evaluator | A required field is missing, has the wrong type, or is linked to a different sample | Check the value actually received by sample ID. Fix the mapping as described in [Q37](./q37-reference-mapping.md) before verifying the value itself |
| Incident records | A service has the same name in a different environment, or the post-recovery window is mistaken for the incident window | Use the original alert's entity ID, time zone, start time, and end time to correct the query scope |
| Data completeness | The API returns only the first page, some minutes are missing, the query times out, or the data has expired | Pause the affected scoring criterion and recover the complete snapshot. If you must resample, validate the result as a new sample instead of filling gaps with zeros |
| Metric definition | The numerator counts failed requests but the denominator counts call attempts, or the error rates are averaged directly across windows | Use a consistent definition of a request. Sum errors and requests separately, then divide |
| Recomputed result | The data is complete and the metric definition is consistent, but the number still conflicts with the original answer | Return the original annotation for correction and record the discrepancy. Once the correction is reviewed, release a new dataset version and rescore the affected results |

## Solution

**Separate evidence collection from writing the answer.** The person or agent writing the answer submits the number and its supporting evidence. The verification procedure uses an independently retained alert record to identify the entity and time window, then runs a registered query against a read-only observability snapshot to retrieve error and request counts. If you only ask a second model to review the same answer, both models may accept the same incorrect number.

The record below uses entirely simulated data and shows what is needed to recompute the result. The query name corresponds to a local function in the test below.

| What to verify | Example value |
| --- | --- |
| Sample and metric | `incident-17`, per-request error rate, expressed as a percentage to two decimal places |
| Entity and time window | `demo/checkout`, 2026-12-01 10:00:00 to 10:05:00 UTC, with the start included and the end excluded |
| Query and observability data | `request-counts-v1`, reads per-minute error and request counts from the read-only snapshot `snapshot-17` |
| Annotation under review | 25.00% |
| Recomputed result | Five windows, with 40 requests and 0 errors each minute. Total: 0 / 200 = 0.00% |
| Disposition | Return the original annotation for correction, retain its version and the verification record, and await review |

**Handle unverifiable numbers separately.** Do not use a number if the annotation has no runnable query. Record why verification is pending and pause only the affected scoring criterion. Pause scoring for the entire sample if that criterion is required to score it. Retire the old sample once you confirm that the original signal cannot be recovered. After correction, rescore the affected samples and batches. Retain the dataset version, scores, and count of valid samples so an annotation fix is not counted as a model improvement.

## Verification {#verify}

Use the same procedure to distinguish three outcomes. “Pass” means only that the number matches the recomputed value; “return for correction” means the values conflict; “pending verification” means the number cannot yet be used for scoring. These outcomes do not approve the entire sample for inclusion in the dataset, judge the agent's performance, or determine whether the incident has been resolved.

| Simulated input | Expected outcome |
| --- | --- |
| 200 requests across five windows, zero errors, annotation of 25% | Return for correction: the recomputed value conflicts with the annotation |
| Same data, annotation of 0% | Pass: zero is a valid value supported by the data |
| Two windows: 1 failure / 1 request and 0 failures / 99 requests | An annotation of 1% passes; 50% from weighting both windows equally is returned for correction |
| No requests, missing windows, duplicate windows, data from a different service, or an unavailable query | Pending verification: record the specific reason and do not score the affected criterion as correct or incorrect |

### R34 · Use the alert to set the scope and recompute the error rate from observability data {#r34}

The example runs only the registered query specified by the incident. Windows use millisecond Unix timestamps and are limited to non-overlapping, whole-minute counts. Percentages are compared in basis points (100 basis points equals 1%), with exact half-basis-point values rounded up. The data access layer must verify pagination, source coverage, and query status, and return `complete: true` only after confirming that the data is complete. Even if all minute windows are present, counts can still be missing within a window. R34 uses local stubs to verify the handling logic, not the completeness of production data collection.

The runnable test keeps its original return values. Statuses are `待核` (pending verification), `通过` (pass), and `退回` (return for correction). The pending reasons, in code order, are: incident scope mismatch, invalid annotation, missing query or mismatched metric definition, query failure, incomplete data, duplicate or out-of-scope window, invalid count, missing window, no requests, and count outside the safe integer range.

<<< @/problems/examples/q61-r34.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q61-r34.test.mjs) from the repository root.

```sh
node --test problems/examples/q61-r34.test.mjs
```

## Sources {#sources}

In the Chapter 25 white paper case study “Agents: Evaluating and tuning agents for IT operations,” the Alibaba Cloud STAROps team describes [how it checked five time windows](/cases/chapter-25/aiops-agent-evaluation.html#基于故障注入的评测集构建循环). The section on [evaluation dataset quality checks](/cases/chapter-25/aiops-agent-evaluation.html#评测集的质量检查) explains how to save the query with its time window and entity, then rerun it.

The original case does not include the sample's exact query, total request count, or detailed observations. The service name, snapshot, timestamps, and counts on this page are all simulated. The regression code does not access production systems.

## Further reading

[Q37 · The evaluator is missing the reference answer field](./q37-reference-mapping.md) · [Q40 · The evaluator reports an error but still shows a pass](./q40-evaluator-errors.md) · [Back to the problem index](./index.md)
