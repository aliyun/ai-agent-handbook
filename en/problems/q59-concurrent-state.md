---
description: "Distinguish tool completion, state commits, and the final read. Record each branch's baseline version and the fields it changed so a stale snapshot that arrives later cannot overwrite a committed result."
---

# Why is one update missing from the saved state if both parallel tasks succeeded?

[Engineering Problem Library](./index.md) / Q59 · Long-running tasks and recovery · Simulated case

::: tip What to check first
Distinguish tool completion, state commits, and the final read. Record each branch's baseline version and the fields it changed so a stale snapshot that arrives later cannot overwrite a committed result.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R33 regression test](#r33) · [Sources](#sources)

## Symptoms

The inventory and shipping branches both read v7. Inventory writes `stock=3` first and gets v8. Shipping later writes back its entire v7-based object with `fee=8`. Both tools succeed, but the final record retains only the shipping update.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| Both writes start from v7, and the later write overwrites the earlier one | A stale snapshot replaced the entire row | Submit only the changes made by the branch and use a version check to prevent stale writes |
| Both branches change the same price | There is a business conflict | Resolve it using the authoritative source, version, or review rules, not arrival order |
| Storage already has v9, but the page still shows v8 | The read replica is lagging or the cache has not refreshed | Compare the commit receipt with the version returned by the read; check the authoritative record if needed |

## Solution

The first commit requires the current version to be v7. If the second commit finds that the version has changed, read v8 and check what the branch depends on and which fields it writes. If the shipping fee does not depend on stock, merge the shipping update into v8 and commit it conditionally. If the fee depends on the stock count, recalculate it.

In production, make the version check and write a single atomic operation. Give each branch result a unique ID to handle duplicate delivery, and limit retries on conflicts. Persisting or explicitly resolving every required branch only completes the merge stage. Before telling the user that the task is complete, check the acceptance criteria defined for the task.

## Verification {#verify}

Run the test twice: force inventory to complete first in one run and shipping to complete first in the other. Both runs must save both fields. Next, have both branches update the same price and retain a record of the conflict. Finally, make the second persistence operation fail; the task should remain pending.

**Acceptance criteria:** In an isolated environment, vary the order of branch completion and writes. Preserve updates to independent fields, resolve same-field conflicts by an explicit rule, and never show the task as fully complete if a write failed.

### R33 · Merge only independent fields from stale snapshots; stop if a dependency changes or the same field conflicts {#r33}

R33 verifies only the scalar merge rule. The supplied read set must cover all dependencies. The integration test must simulate a failed conditional write and confirm that the branch commit was not incorrectly recorded as successful.

<<< @/problems/examples/q59-r33.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q59-r33.test.mjs) from the repository root.

```sh
node --test problems/examples/q59-r33.test.mjs
```

## Sources {#sources}

[Google ADK #8325](https://github.com/google/adk-python/issues/8325) (incident report)

The report concerns parallel scalar updates reverting when completion order differs from call order. Inventory and shipping are test fields used here to distinguish problems in writing state from problems in merging it.

## Further reading

[Q20 · Both branches were approved, so why did only one continue?](./q20-parallel-approval.md) · [Q63 · Both agents committed successfully. Why were the changes still overwritten?](./q63-concurrent-overwrite.md) · [Related chapter](/run/chapter-08.html) · [Back to the problem index](./index.md)
