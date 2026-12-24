---
description: "Have the server derive the readable scope from the current identity and enforce it in storage queries, cache hits, and reranking. Abort the query if the scope cannot be determined."
---

# How do you isolate different customers' memories during retrieval?

[Engineering Problem Library](./index.md) / Q14 · Context and memory · Simulated case

::: tip What to check first
Have the server derive the readable scope from the current identity and enforce it in storage queries, cache hits, and reranking. Abort the query if the scope cannot be determined.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R23 Regression test](#r23) · [C17 Checklist](#c17) · [Sources](#sources)

## Symptoms

Test tenants A and B both have user 17 and session 8. Write a blue tag in A, then ask the same question with B's identity. If the result is correct with a cold cache but the tag crosses tenants after warm-up, check the shared cache first. Changing vector similarity will not fix the problem.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| A direct primary-key read returns the other tenant's tag | The storage key lacks an ownership dimension | Build a composite key from the tenant, principal, and memory domain, and investigate legacy data |
| The primary key is correct, but vector retrieval returns out-of-scope candidates | The runtime path did not pass the scope | Check the query actually sent and how the backend applies filters; partition the data if necessary |
| The problem occurs only on cache hits or after a role change | The cache reused stale permissions | Include the authorization scope version in the key and recheck permissions even on cache hits |

## Solution

Derive the query scope from a trusted identity so prompts cannot override it. Authorize personal memory, team sharing, and temporary session state separately. Restrict the visible set at the storage layer before taking the top k results. Taking the global top k and filtering afterward can expose content and crowd out authorized records that should have matched.

Use a test double to assert at the retrieval boundary that every candidate is within the authorized scope. If you find an out-of-scope candidate, stop using the results for that request and raise an alert that does not include the original text. Verify that managed APIs, direct SDK calls, and background indexing jobs apply the same rules.

## Verification {#verify}

Warm the cache sequentially, then retrieve concurrently as A and B. Revoke team access and retry against the old cache. Check the candidates, the inputs to reranking, the model input, and the answer the user sees separately.

**Acceptance criteria:** Have two test tenants with identical local IDs read and write in parallel. Each must be able to retrieve its own records. Neither other tenants nor unauthorized requests may see those records in the candidates or the final input.

### R23 · Cache entries are separated by authorization scope and version; out-of-scope candidates are rejected before reaching the model {#r23}

R23 uses fictional records to verify isolation by personal scope and cache version. It does not cover team sharing or storage-layer authorization. Do not trust a scope or version supplied by the requester.

<<< @/problems/examples/q14-r23.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q14-r23.test.mjs) from the repository root:

```sh
node --test problems/examples/q14-r23.test.mjs
```

### C17 · Checklist {#c17}

- Identity and scope come from a trusted server.
- Writes, direct reads, vector retrieval, and reranking all enforce ownership constraints.
- After access is revoked, stale cached content does not enter the candidate set or model input.
- Deny access by default when identity is missing, scope is stale, or legacy records are missing ownership labels.

## Sources {#sources}

[Microsoft Azure guide to multitenant identity and access management](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/identity) (reference for the approach)

Use the guide to design trusted tenant identity and access boundaries. Cross-tenant retrieval is a defensive test scenario designed for this article, not evidence that a data leak occurred.

## Further reading

[Q11 · How do you keep a one-time address change out of long-term memory?](./q11-memory-scope.md) · [Related chapter](/run/chapter-08.html) · [Back to the problem index](./index.md)
