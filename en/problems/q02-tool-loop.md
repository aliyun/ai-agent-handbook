---
description: "First check whether the last call changed the task state. Finish if you can answer, ask a follow-up if input is still missing, and continue only if you have new evidence. The parent task owns the overall step budget."
---

# Why does the agent keep repeating the same step without making progress?

[Engineering Problem Library](./index.md) / Q02 · Tasks and tool calls · Simulated case

::: tip What to check first
First check whether the last call changed the task state. Finish if you can answer, ask a follow-up if input is still missing, and continue only if you have new evidence. The parent task owns the overall step budget.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R18 Regression test](#r18) · [Sources](#sources)

## Symptoms

A procurement assistant needs to find two invoices awaiting reconciliation. The first page returns invoice A and the next-page cursor p2. The second page returns A and p2 again. The third call uses exactly the same arguments, and each time the model says, “Check one more page.” If each subflow gets three attempts but the parent keeps restarting it, the local limit cannot stop the loop.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Consecutive calls use the same tool, but p2 changes to p3 | Pagination is progressing normally | Track visited pages and new records; continue until the goal is met or the last page is reached |
| The same query returns to a previous cursor and adds no results | Pagination is cycling, or the cache has returned a stale page | Stop this branch, retain A and the cursor where it stalled, and explain what is still missing |
| Each round gets a new run ID, and the step count starts again at zero | The outer layer replaced the task or reset its budget | Count actual calls under the parent task ID, charging retries to the same allowance |

## Solution

Identify each read by the task ID, data version, normalized query, and cursor. Strip only irrelevant fields such as timestamps; keep the tenant, time window, and filters. If the model keeps calling tools even after getting new evidence, check whether it is forced to choose a tool. Once the conditions are met, it should be allowed to answer directly.

A polling task may show no change for a while. Give it a separate polling interval, deadline, and final status check. Do not present “Still processing” as completion. The example below applies only to pagination over a fixed snapshot.

## Verification {#verify}

Change the second page to return B and end pagination. Both invoices should be collected. Then make p2 point back to the start and check that A remains in the results, the task is incomplete, and no fourth read occurs.

**Acceptance criteria:** Normal pagination retains progress. When a cursor repeats or the budget is exhausted, the task stops within the step limit and reports why.

### R18 · Pagination over a fixed snapshot visits only new cursors and independently caps total calls {#r18}

R18 verifies only the pagination budget and cursor-cycle detection for one run over a fixed snapshot. You still need to verify that restarting the parent task does not reset the original budget.

<<< @/problems/examples/q02-r18.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q02-r18.test.mjs) from the repository root:

```sh
node --test problems/examples/q02-r18.test.mjs
```

## Sources {#sources}

[n8n #37779](https://github.com/n8n-io/n8n/issues/37779) (issue report)

According to the report summary, a node retry may start a new round after the step limit is reached. The pagination example above shows how to detect a local loop and have the parent task enforce the overall budget.

## Further reading

[Q05 · Why did a request return 429 without a retry, while a timed-out write ran twice?](./q05-retry-budget.md) · [Related chapter](/build/chapter-04.html) · [Back to the problem index](./index.md)
