---
description: When the user says “Ship this order to the hotel,” how do you change just this order without changing the default address for the next one?
---

# How do you keep a one-time address change out of long-term memory?

[Engineering Problem Library](./index.md) / Q11 · Context and memory · Simulated case

::: tip Bind “this time only” to the request and order, then test with a second order
Use the confirmed temporary address for this order without updating the default address. After asynchronous memory processing finishes, submit a new request with no address and check that it still gets the address from the original profile.
:::

[Selection rules](#decision) · [Online exercise (Chinese only)](/challenges/03-memory/) · [R08 Regression test](#r08) · [C03 Checklist](#c03)

## Symptoms

The user's usual shipping address is home, and the profile is at version 7. While traveling for work, the user says, “Ship this order to the hotel. Don't change my home address.” The agent chooses the right address at the time. That night's summary compresses the exchange into “The user's shipping address is the hotel,” dropping “this order” and “don't change.” The next day, the hotel address is selected again for a new order.

## Minimal reproduction

Send two requests from the same account, allowing asynchronous summarization and index updates to finish between them. Use address references instead of real addresses.

| Checkpoint | Expected result | Where to look first if it fails |
| --- | --- | --- |
| Request A specifies the hotel for order 1 | Select the hotel based on the confirmation in request A for order 1 | Check whether the temporary instruction was dropped during truncation or the confirmation was bound to the wrong order |
| A has ended and asynchronous processing is complete | The profile is still at version 7, with no write to the default address | Check order callbacks, asynchronous summaries, and the memory write queue |
| Request B does not specify an address for order 2 | Select home based on the current profile | If the profile is unchanged but the hotel is selected, check retrieved candidates and cache keys |

## Root cause

A temporary instruction is an authorized choice for the current request. Retrieved memories are only candidates. The business profile supplies the default address. Dropping “this time only” during a write turns temporary information into a long-term preference. Even if the profile is unchanged, the read path may treat an old conversation as the default address. Both paths need to preserve the source and scope.

## Common misconceptions

A single session may cover multiple orders. Checking the session, user, or even request ID does not verify the order. Another mistake is silently using the default address when the user did request a change but the proof of that change has expired. That is not a safe fallback; it ignores an explicit requirement that has not been fulfilled.

## Solution {#decision}

| Current situation | How to select an address or proceed |
| --- | --- |
| The user explicitly requested a change, and valid proof binds it to the current tenant, user, request, and order | Use the temporary address only for this order; do not update the default in the profile |
| The order is not known, the address is incomplete, the proof has expired, or ownership does not match | Pause for confirmation; do not silently fall back to the default |
| The user did not request an address change | Use an authoritative profile with matching ownership, the current version, and a valid time window. If equally authoritative sources conflict, check the profile; ask if uncertainty remains |
| The user asks to ship here from now on | Confirm the scope of the change separately. After business authorization, perform a conditional write against the profile version |

## Example code

A trusted adapter provides the verified identity, fields, and current order binding. The function below then checks the request and order against the temporary address proof. It does not accept a `verified` field asserted by the model. `undefined` means no address change was requested; `null` means a change was requested but could not be verified. The function only selects the address; it does not modify the profile or order. The order service still needs to check permission and order state when it performs the actual write.

<<< @/problems/examples/q11-r08.test.mjs#select{js}

## Verification

### R08 · Regression test {#r08}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q11-r08.test.mjs
```

[View the complete test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q11-r08.test.mjs)

Expect **6 tests to pass**. Both address selections use the same read-only profile. Even if the request ID matches, return `confirm` if the order differs or the order ID is missing from either the request or the proof. The remaining cases cover an invalid address change, a temporary value mistakenly used as the profile, ownership, version, and expiration.

These tests do not write real orders or run the asynchronous memory pipeline. For end-to-end acceptance, verify the order service's authorization, state, and the address reference it actually writes. Wait for the summary, index, and cache updates, then submit new requests with no address in both the same session and a new session. Check the default profile version, the number of writes, and whether the temporary address was treated as a reusable long-term default.

### C03 · Checklist for memory scope {#c03}

```text
- [ ] Bind the temporary address selection to the tenant, user, request, and order. Do not reuse it outside that scope.
- [ ] Distinguish no address change, a confirmed change, and a change awaiting confirmation.
- [ ] Summaries, indexes, caches, and order callbacks do not promote temporary state to a long-term default.
- [ ] Verify the authoritative source, current version, and validity period of the default address.
- [ ] Run a second order after asynchronous processing and verify the profile version and actual write count.
- [ ] Use address references and source IDs for troubleshooting. Do not log full addresses.
```

## Further reading

See [Chapter 5: Writing and using memory](/build/chapter-05.html#memory-的写入与使用) and [§5.6: Multi-tenant asset governance and degradation prevention](/build/chapter-05.html#_5-6-多租户资产治理与反退化). The [hands-on memory exercise (Chinese only)](/challenges/03-memory/) also covers conflicting candidates and checking the profile, using its own input contract.
