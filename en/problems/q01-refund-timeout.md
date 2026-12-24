---
description: How can you avoid a duplicate refund when the request times out and the first lookup finds nothing, and verify recovery with the R01 simulated regression test?
---

<script setup>
import RefundTimeline from '../../.vitepress/theme/components/RefundTimeline.vue'
</script>

# A refund request timed out. Can the agent send it again?

[Engineering Problem Library](./index.md) / Q01 · Tool calls and task recovery · Simulated case

::: tip Look up the original refund first; don't resend it with a new key
A timeout only means the caller did not receive a response in time. An empty first lookup does not mean the refund was never executed: the lookup may lag or may have used the wrong scope. Consider retrying within budget with the original idempotency key only after confirming that the deduplication contract, original request parameters, and authorization are all still valid. Otherwise, stop automated writes and hand off for manual verification if necessary.
:::

[Decision table](#decision) · [Online exercise (Chinese only)](/challenges/01-refund-timeout/) · [R01 Regression test](#r01) · [C01 Checklist](#c01)

## Symptoms

The agent sends a refund request and gets no response after 5 seconds. It looks up the original operation once and receives `not_found`. The agent still does not know whether the money was refunded. It can tell the user, “We attempted to initiate the refund and are still verifying the result.” Do not say “The refund was accepted” without evidence of acceptance or “The refund was issued” without evidence of success.

## Minimal reproduction: Same timeout, two different outcomes

Suppose an 80 yuan refund is due on a 200 yuan order. Switch between the two simulated timelines below: the agent sees exactly the same thing in the first three steps, but what happens on the payment provider's side differs. R01 reproduces scenario A.

<RefundTimeline />

## Root cause: The call outcome is not the business outcome

The call timeout, execution by the payment provider, and the lookup view update are three separate events that need not happen at the same time. After a restart, the runtime can recover the call record, but that does not tell it whether the payment provider executed the refund. The business application defines what counts as “refund complete.” The harness (the build and orchestration layer) checks the evidence against those rules and allows confirmation only if the checks pass. For example, if the provider confirms the refund succeeded but the business promised that the funds would reach the customer's account, those two states are not interchangeable.

| Identifier | What it identifies |
| --- | --- |
| Order ID | The order the refund belongs to. Two legitimate partial refunds can share an order ID |
| Business refund operation ID | The specific authorized refund. Two legitimate partial refunds should have distinct operation IDs |
| Idempotency key | Which requests the payment provider should treat as retries of the same operation. Keep the original key, parameters, and scope for the same operation |
| Payment provider refund ID | The identifier the payment provider assigns to a refund. Save it when available and associate it with the business refund operation for lookups or audits |

## Common misconceptions

| Misconception | Why it's wrong |
| --- | --- |
| One lookup returned `not_found`, so it's safe to resend with a new key | Lookups can lag or use the wrong merchant, account, or search criteria. A new key can create a second refund |
| If the latest attempt did not execute, the operation did not happen | Even with evidence that this attempt did not execute, an earlier attempt may already have taken effect or may still be in progress |
| A successful refund on the order proves this refund succeeded | It could be a different partial refund. A model saying “Complete” or an API returning only HTTP 2xx is not enough to establish that this operation succeeded |

## Solution: Look up the refund before deciding whether to retry {#decision}

Before the first write, persist the business refund operation ID, idempotency key, payment provider scope, order, amount, and currency. After a timeout or restart, look up the same operation using identifiers the API supports and use the provider's response to verify the association. The business operation ID may not be usable directly with the payment API; design a trustworthy way to correlate the records in advance. If you cannot distinguish the refunds, do not treat order-level success as proof that this refund succeeded.

| Evidence | Next step |
| --- | --- |
| A trusted result matches this operation and meets the business success criteria | Save the evidence, confirm success, and stop writing |
| The refund is in progress, or no record is visible within the lookup delay window specified by the API | Keep checking at the agreed interval without resending. Hand off if the result is still unknown at the overall task deadline |
| The outcome is still unknown after the lookup delay window, with no evidence of processing | Retry with the original key only if the API permits it, deduplication still covers the original key and scope, the parameters are unchanged, and the authorization and retry budget still hold. Then verify the receipt. All workers handling the same operation share the attempt count and deadline |
| The original key is lost, deduplication has expired, authorization is no longer valid, or the parameters or deduplication rules cannot be verified | Stop automated writes. Hand the request, available evidence, and open questions to someone authorized to investigate |
| A specific attempt is known not to have executed | Check the operation as a whole first. Initiate a new request through the business authorization flow only after confirming that no prior attempt has taken effect or can still take effect. Do not keep retrying an unchanged request after a deterministic error |

The payment provider must guarantee the corresponding deduplication behavior. A client-generated key alone does not guarantee that the operation executes only once. A handoff is not a successful business outcome. Late receipts must still be matched to the original operation and verified.

## Example code: R01 only looks up the refund; it does not resend it

R01 simulates recovery with a serialized record; it does not test actual writes to disk or process restarts. The example performs at most two lookups and notifies the user only when it receives a matching success receipt. If it cannot confirm success, it returns an unresolved result. `read` accepts only lookup results from a trusted payment adapter, not statuses generated by the model. A production implementation also needs tool-call timeouts, an overall deadline, durable evidence, notification deduplication, and manual handoff. This code is not a general-purpose payment adapter.

<<< @/problems/examples/q01-r01.test.mjs#recover{js}

## Verification {#r01}

Run from the repository root with Node.js 22 or later. You do not need to install dependencies, call a model, or connect to a payment service.

```bash
node --test problems/examples/q01-r01.test.mjs
```

[View the complete test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q01-r01.test.mjs). The simulated service executes the refund and then drops the receipt. The first lookup returns `not_found`; a subsequent lookup finds the original refund. Expect **5 tests to pass**. R01 verifies that only one refund occurs, recovery does not issue another write, success is not reported before the evidence arrives, and completion is confirmed once it does. The other four checks verify that another refund on the same order is not accepted as evidence of success and that the assertions catch three faulty implementations: issuing a duplicate refund with a new key, reporting success too early, and handing off to a person when success could have been confirmed automatically.

The following are proposed test specifications. **They are not part of the executable R01 test suite.**

| ID | Simulated condition | Verifiable outcome |
| --- | --- | --- |
| R02 | The first request never arrives, and the server allows a retry with the same key | Keep the original key, parameters, and scope; only one refund occurs |
| R03 | The client process restarts after the refund executes | Recover the original operation from real persistent storage, do not create a new one, and ultimately confirm it with evidence |
| R04 | Processing continues until the deadline | Stop automated writes; hand off with evidence and open questions; do not send a success notification |
| R05 | The deduplication window has expired and the original result is still unknown | Do not resend automatically; start the verification process |
| R06 | The same order has two approved partial refunds | Use a separate operation ID and key for each refund. Each retry keeps its original key, and each refund takes effect at most once |

### C01 · Checklist for retrying write operations {#c01}

Copy the Markdown below for code reviews of write operations such as refunds, publishing, and issuing coupons. Attach the relevant API contract or test record to each item.

```text
- [ ] Save the operation ID, idempotency key, scope, and parameters before the first call so they can be recovered after a process restart.
- [ ] Confirm the deduplication scope, validity period, response to the same key with different parameters, and handling of concurrent requests.
- [ ] Distinguish unknown, in progress, successful, and explicitly rejected results; do not treat rejection of one attempt as proof that the operation never executed.
- [ ] If the first lookup is empty, check for lookup lag and verify the scope. Do not use order-level results as operation-level evidence.
- [ ] Allow retries only while authorization and the deduplication contract remain valid. Workers share the overall deadline and attempt count.
- [ ] Concurrent takeover by multiple instances does not create a new operation. Each success notification can be traced to trusted evidence for this operation.
- [ ] Stop writes and hand off when the deadline expires. Before taking over, the operator checks late receipts and the original request instead of immediately resending it.
```

## Further reading

- [Chapter 4: Choose a recovery strategy by failure type](/build/chapter-04.html#_4-6-1-针对失败类型选择恢复策略) and [Let evidence determine completion](/build/chapter-04.html#_4-6-2-让完成由证据决定).
- [Chapter 10: Responsibilities for recovery and idempotency](/run/chapter-10/overview.html#_10-1-3-恢复与幂等的责任划分).
- [Online refund exercise (Chinese only)](/challenges/01-refund-timeout/): Decide how to look up, wait, or retry in `onRefundTimeout(ctx)`. In `canComplete(ctx)`, decide whether completion is justified by the saved evidence without calling tools. The exercise uses a fixed model and a simulated API and looks up refunds by order. It does not cover the lookup lag in R01, validate the deduplication window of a real payment API, or verify correlation across multiple refunds.
- [Stripe API contract for idempotent requests](https://docs.stripe.com/api/idempotent_requests) and [Trace a refund](https://docs.stripe.com/refunds#tracing-refunds): Use these to compare server-side guarantees with the status of funds reaching the customer. Do not generalize them to other APIs.
