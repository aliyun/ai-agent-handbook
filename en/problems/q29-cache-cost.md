---
description: "Check whether total input usage already includes cache hits, then price each non-overlapping category separately. Inputs of the same length can have different cache hit rates."
---

# Why did token costs change when the conversation stayed the same length?

[Engineering Problem Library](./index.md) / Q29 · Cost and model routing · Simulated case

::: tip What to check first
Check whether total input usage already includes cache hits, then price each non-overlapping category separately. Inputs of the same length can have different cache hit rates.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R25 Regression test](#r25) · [C21 Checklist](#c21) · [Sources](#sources)

## Symptoms

Suppose an API reports 10,000 input tokens, including 8,000 cache-read tokens. Uncached input costs 2 yuan per thousand tokens, cache reads cost 0.2 yuan per thousand, and there are no additional cache writes. The input cost is 2 × 2 + 8 × 0.2 = 5.6 yuan. With no cache hits, it would be 20 yuan.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| Prefix length is about the same, but cache hits drop suddenly | Dynamic content near the start of the input or the cache scope changed | Compare tool declaration order, template versions, routing, and cache lifetime |
| The provider's usage breakdown is unchanged, but the internal calculation comes to 21.6 yuan | The full input was billed at the uncached rate even though it already included cache reads | Confirm which fields overlap, then subtract the 8,000 cache-read tokens from the full-price portion |
| The provider does not return a cache-hit field | There is no usage measurement to rely on | Mark cache hits as unknown and retain the bill total; do not report an estimate as measured usage |

## Solution

Some APIs already exclude cache reads and writes from ordinary input. In that case, add the separate categories together; subtracting them again would undercount. If cache writes have a separate rate or surcharge, check whether that charge replaces or adds to the ordinary charge. Record the pricing version, billing unit, currency, and request ID.

Keep the model and route fixed. Warm the cache first, then repeat the exact same prefix, and finally change only the test marker at the start of the prefix. Confirm that the requests meet the provider's caching requirements. Reconcile output, retries, and fallback requests separately before rolling them up into the cost of one business task.

## Verification {#verify}

First reproduce the 5.6 yuan calculation. Then change the breakdown to 2,000 ordinary input tokens and 8,000 separately reported cache-read tokens. The cost should be the same. Finally, remove the cache-read field: even if the two requests are the same length, you cannot conclude there were no cache hits.

**Acceptance criteria:** Under supported test conditions, compare an unchanged prefix with one that has a known change, and reconcile the provider's usage fields and cost breakdown. Mark missing cache metrics as unknown and do not bill cache usage twice.

### R25 · Both input accounting conventions produce the same cost, and unknown cache hits are not treated as zero {#r25}

This example uses fixed inputs to test the calculation logic in isolation. After integration, follow the steps above to verify the entire workflow.

<<< @/problems/examples/q29-r25.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q29-r25.test.mjs) from the repository root.

```sh
node --test problems/examples/q29-r25.test.mjs
```

### C21 · Checklist {#c21}

- Confirm whether total input includes cache reads and writes.
- Verify the model, route, billing unit, and effective date for each request.
- Account for retries and output separately.
- Do not fill in unknown usage with zero.

## Sources {#sources}

[LiteLLM #40006](https://github.com/BerriAI/litellm/issues/40006) (related case)

The report concerns double-counting cache reads under custom pricing. The rates and field conventions above are illustrative. Calculate actual costs using the model and the provider's bill.

## Further reading

[Q31 · Does a cheaper model still lower the cost per successful task after rework?](./q31-cost.md) · [Related chapter](/governance/chapter-13.html) · [Back to the problem index](./index.md)
