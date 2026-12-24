---
description: "Record the version actually used by the request separately from the version saved in the session. Rolling back the default configuration does not undo persisted state, cached bindings, or external actions."
---

# Why do old sessions still fail after rolling back a model or Skill?

[Engineering Problem Library](./index.md) / Q50 · Deployment and release · Simulated case

::: tip What to check first
Record the version actually used by the request separately from the version saved in the session. Rolling back the default configuration does not undo persisted state, cached bindings, or external actions.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C27 Checklist](#c27) · [Sources](#sources)

## Symptoms

The old implementation reads `address`; the new one rewrites it as `ship_to`. After a problem is detected, the default routing is rolled back. New sessions can look up addresses, but sessions that went through the upgrade report a missing field. First, copy a failing session and prevent the copy from accessing real write tools.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| New sessions work with both implementations, but only the rolled-back version fails to read the old snapshot | The new version rewrote the snapshot | Inspect the state version and field migration, then check read compatibility on a copy |
| The UI shows the rollback, but resumed tasks still load the newer version | The session pins a version, or the queue is still processing work with the previous configuration | Check what actually loaded and rebind within the supported compatibility range |
| The fields are readable, but resuming submits the request again | An unresolved write was treated as if it had never run | Check the business receipt and prevent automatic replay until the outcome is confirmed |

## Solution

Test both the pre- and post-rollback versions with an empty session and with separate copies of the same failing snapshot. Start each comparable run from the same state. Record the actual model, prompt, Skill, tool declarations, and checkpoint version. Use a pre-upgrade backup to help determine when the state first became unreadable.

Migrate a fresh copy first. Test what happens when both fields are present but have different values. Do not silently pick one when they conflict. Keep the original backup and a recovery pointer. Resume a session only after its reads and writes have been verified and its pending work has been reconciled.

## How to verify {#verify}

Add an order-creation request with an unknown outcome to the failing snapshot. Even when the address is readable again, do not submit another order. When the stub finds the original order, reuse its receipt. New sessions should still be able to process orders normally.

**Acceptance criteria:** In an isolated environment, test both pre- and post-rollback versions against new and old sessions. Compatible combinations should pass; unreadable state should halt processing explicitly or be migrated. Do not automatically replay an earlier write with an unknown outcome.

### C27 · Checklist {#c27}

- Verify all four combinations independently: two versions (pre- and post-rollback) × two session types (new and old).
- Check the version actually loaded and any older tasks still in the queue.
- Make sure the original snapshot can be restored and there is a rule for handling conflicting fields.
- Reconcile external actions whose outcomes are unknown before proceeding.

## Sources {#sources}

[Dify #47410](https://github.com/langgenius/dify/issues/47410) (related case) · [LangGraph #10153](https://github.com/langchain-ai/langgraph/issues/10153) (related case)

The two reports concern session variable renaming and changes to historical state formats, respectively. The crossed tests above help identify differences that persist after rollback.

## Further reading

[Q53 · Can old sessions resume after a storage backend change or framework upgrade?](./q53-state-migration.md) · [Related chapter](/optimization/chapter-23.html) · [Back to the problem index](./index.md)
