---
description: "Use a stable business operation ID to identify the same intent, and claim it atomically before executing. If the queue acknowledgment is lost, the worker taking over checks the business receipt first. The consumption record alone cannot determine whether to redo the work."
---

# How do you prevent duplicate processing when a task message is delivered twice?

[Engineering Problem Library](./index.md) / Q10 · Long-running tasks and recovery · Simulated case

::: tip What to check first
Use a stable business operation ID to identify the same intent, and claim it atomically before executing. If the queue acknowledgment is lost, the worker taking over checks the business receipt first. The consumption record alone cannot determine whether to redo the work.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R22 Regression test](#r22) · [C16 Checklist](#c16) · [Sources](#sources)

## Symptoms

A customer confirms a single shipment. Two messages, m1 and m2, reach different workers. The message IDs differ, but both refer to shipping operation ship-71. Both workers check the database, see “Not shipped,” and create a waybill. A separate check followed by a write leaves a race window.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Same operation ID and matching parameters, first delivery | No worker has claimed the operation | Enforce uniqueness on tenant, action, and operation ID, and atomically write an in-progress record |
| Same operation ID and matching parameters, result already exists | Duplicate delivery | Reuse the verified result, then acknowledge the message |
| Same operation ID, different address | Different intents share the same key | Refuse to reuse the result and check the upstream version and authorization |

## Solution

The consumer passes the operation ID through to the carrier. If a worker exits after the carrier creates a waybill but before saving it locally, the new worker looks up the shipment by the original ID first. If no record is visible yet, keep the result pending verification. Retry only if the downstream service still guarantees deduplication for the same key and the request intent is unchanged.

A local transaction can protect the claim record, but it cannot guarantee that an external system executes the operation only once. Without deduplication and a retrievable receipt, pause automatic creation of replacement waybills. Keep deduplication records at least through the windows for possible redelivery and manual replay.

## Verification {#verify}

Deliver m1 and m2 concurrently, then force the worker to exit after creating the waybill. The worker taking over should return the same waybill number. Finally, initiate another legitimate shipment for the same customer, ship-72. It must not be incorrectly blocked.

**Acceptance criteria:** Deliver two messages for the same operation concurrently, then simulate an exit after the downstream commit but before message acknowledgment. After recovery, the same operation has only one result, and distinct operations are not incorrectly deduplicated.

### R22 · Concurrent duplicates and recovery after a post-commit exit reuse the original shipping receipt {#r22}

R22 uses shared memory to simulate a durable claims table and downstream receipts. It verifies that a newly created worker can look up the original result. Database crash recovery, takeover, and real external writes still need to be verified in an isolated environment.

<<< @/problems/examples/q10-r22.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q10-r22.test.mjs) from the repository root:

```sh
node --test problems/examples/q10-r22.test.mjs
```

### C16 · Checklist {#c16}

- Business operation IDs are independent of message IDs.
- Claims use a uniqueness constraint or an atomic conditional write.
- Reconcile expired claims before deciding whether to take over.
- Reject different parameters under the same key and allow legitimate new intents through.

## Sources {#sources}

[Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) (reference for the approach) · [AWS Builders’ Library](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) (practical reference)

Standard queues may deliver messages more than once. Idempotent APIs also need to handle cases where the caller does not receive a result. Verify these two kinds of duplication separately.

## Further reading

[Q06 · How do you resume an interrupted task without publishing the report twice?](./q06-resume.md) · [Related chapter](/run/chapter-12.html) · [Back to the problem index](./index.md)
