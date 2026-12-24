---
description: "Define field types, null semantics, and time intervals first. Then compare each backend's results with a hand-written set of expected IDs. Two backends can agree and still both be wrong."
---

# Why does the same filter return extra records or miss some after a database migration?

[Engineering Problem Library](./index.md) / Q56 · Knowledge bases and retrieval · Simulated case

::: tip What to check first
Define field types, null semantics, and time intervals first. Then compare each backend's results with a hand-written set of expected IDs. Two backends can agree and still both be wrong.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R32 regression test](#r32) · [Sources](#sources)

## Symptoms

Within the same test tenant, A has a boolean flag of `false`, B has the number `0`, C has `null`, and D lacks the field. A query for records explicitly marked “no” should return only A. If the new backend also returns B, check the bound parameters and the stored field types.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| `false` also matches `0` | Type coercion occurs during a write or comparison | Inspect the actual stored types and use type-strict comparisons |
| Queries for an absent key and for `null` return the same records | Two kinds of missing data have been conflated | Make the field-existence condition explicit; add and backfill a status column if needed |
| Differences occur only around midnight | Time zones or interval endpoints disagree | Calculate boundaries in the business time zone first, then convert them to a common time reference |

## Solution

For June 1, 2026 in Beijing time, the UTC start is May 31 at 16:00 and the UTC end is June 1 at 16:00. Include the start and exclude the end. Do not substitute 23:59:59 on the current day for midnight at the start of the next day.

Use the same sanitized snapshot for both backends and run queries either without pagination or through every page. Save the filter expressions, parameter types, and set differences. Push both authorization scope and business conditions down to the backend. Stop the cutover if either backend returns any unauthorized record. Hiding extra results in the frontend does not fix the storage-layer problem.

## Verification {#verify}

Add three records: one with `false` in a different tenant, one with `false` exactly at the end of the interval, and one with the string `"false"`. Verify that only A matches. Use the same approach for `true` versus the integer `1`, then verify that two adjacent daily windows produce neither duplicates nor gaps.

**Acceptance criteria:** Verify positive and negative cases for booleans, missing fields, and date boundaries. Compare document IDs, not counts, under the same contract. Neither backend may return documents the caller is not authorized to access.

### R32 · Define expected migration results with strict types, time boundaries, and tenant scope {#r32}

R32 only supplies expected results; it does not query a database. Send the same business conditions to both real adapters, then compare each one's results with the expected IDs.

<<< @/problems/examples/q56-r32.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q56-r32.test.mjs) from the repository root.

```sh
node --test problems/examples/q56-r32.test.mjs
```

## Sources {#sources}

[LangGraph #9792](https://github.com/langchain-ai/langgraph/issues/9792) (incident report)

The report shows differences in boolean and integer filtering across backends. Date boundaries and missing fields are additional migration checks introduced here.

## Further reading

[Q14 · How do you isolate different customers' memories during retrieval?](./q14-retrieval-isolation.md) · [Related chapter](/run/chapter-08.html) · [Back to the problem index](./index.md)
