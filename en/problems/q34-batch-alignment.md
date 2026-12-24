---
description: "Verify the one-to-one correspondence between inputs and outputs in each batch before committing results. Equal row counts do not prove that any individual row matches."
---

# Why do batch totals match when tickets and results do not?

[Engineering Problem Library](./index.md) / Q34 · Cost and model routing · Simulated case

::: tip What to check first
Verify the one-to-one correspondence between inputs and outputs in each batch before committing results. Equal row counts do not prove that any individual row matches.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R26 Regression test](#r26) · [Sources](#sources)

## Symptoms

The first batch sends A and B and returns A. The second sends C and D and returns C, D, and D. Across both batches, there are four inputs and four outputs. Joining the two lists by position puts C's result on ticket B without ever going out of bounds.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| IDs are stable, but the order changes | Parallel work completes out of order | Verify the batch, the set of IDs, and their uniqueness, then reorder by key |
| An ID is missing from one batch and another batch contains a duplicate | A batch partially failed or was resubmitted | Isolate the affected batches and keep a record of missing, duplicate, and cross-batch IDs |
| The response is only an array of vectors, with no IDs | Order is usable only if documented as guaranteed | Check counts, dimensions, and the ordering contract for each batch. If there is no guarantee, test with one item at a time |

## Solution

Before committing results, check the inputs for duplicate IDs as well. For tickets that can change, include the version in the key so a late result from an old batch cannot overwrite newer content. A set check cannot detect incorrect content attached to the correct ID. To catch that, spot-check known inputs against their expected outputs.

Stage the whole batch first. Publish it only after its checks pass. If validation fails, recompute using the original batch ID or recompute only the entries known to be missing. Do not start writing the first few results and wait for a mismatch before stopping.

## Verification {#verify}

Run the example as two batches and confirm that no mismatched results are written. Then return two results in each batch but swap B and C. Both batches should still be rejected. Finally, reverse only the order within each batch. An implementation that uses reliable IDs should accept and align the results correctly.

**Acceptance criteria:** Use fixed samples so that one batch is short by one result and another has one extra. The system must not commit mismatched results even when the totals match. In the valid control case, every input maps only to its correct result.

### R26 · Reject cross-batch mismatches and duplicates, but allow reordering by ID within a batch {#r26}

R26 verifies only that IDs and results align within a batch that is already bound to its inputs. During integration, first verify the batch identity and input versions. Verify that the system does not fabricate results or write a success status when a batch is mismatched or rejected, or when entries are missing.

<<< @/problems/examples/q34-r26.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q34-r26.test.mjs) from the repository root.

```sh
node --test problems/examples/q34-r26.test.mjs
```

## Sources {#sources}

[AgentScope #4233](https://github.com/agentscope-ai/agentscope/issues/4233) (related case)

The original report discusses misaligned vector batches. Ticket IDs make the same kind of mismatch easier to see in this example; they are not business objects from the original project.

## Further reading

[Q55 · Why is an indexed document missing from search results or returning the wrong passage?](./q55-rag-retrieval.md) · [Related chapter](/optimization/chapter-17/overview.html) · [Back to the problem index](./index.md)
