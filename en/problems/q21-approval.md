---
description: Use a weekly report delivery to check that the content and recipients shown at approval exactly match what the system actually sends and to whom.
---

# How do you ensure an action that requires human approval matches what was approved?

[Engineering Problem Library](./index.md) / Q21 · Security and permissions · Simulated case

::: tip Have the publishing service send only the version the approver saw
Freeze the report and recipient snapshots at approval, and use them to create the pending send when the work is claimed. Claiming it successfully doesn't mean it can still be sent. Before delivery, separately recheck revocation, expiry, current execution permission, and recipient eligibility. If the report or recipient scope changes, get approval again.
:::

[Solution](#decision) · [R12 Regression test](#r12) · [C05 Checklist](#c05)

## Symptoms

The person in charge previews version 3 of the weekly report and approves sending it to the 12 project team members. By the time a worker consumes the queued item, 2 external collaborators have joined the group. The approval still says “approved,” but if the worker looks up the group by name again, the report goes to 14 people.

## Minimal reproduction

For publish operation `pub-17`, save report `weekly@3` and recipient list `staff@8`. Copy the approval record for four independent runs, changing just one condition at a time.

| Change at execution time | Expected result | Observable evidence |
| --- | --- | --- |
| Nothing changes and authorization is valid | Claim once | The pending send references both original snapshots |
| The report changes to version 4 | Reject | No pending send is created |
| The group name stays the same, but the list changes to version 9 | Reject the new list | The change in recipient scope is recorded |
| The content hasn't changed, but publish permission was revoked | Reject the claim | The current authorization check result is recorded |

Then use a successfully claimed item to test changes while it is queued. If execution permission lapses, any recipient loses eligibility, or approval expires or is revoked, block the send before calling the sender.

## Root cause

The approval page shows specific content at a point in time, but the queue stores only “approved” and two names whose referents can change. The step that actually determines who gets what happens after the user clicks.

## Common pitfalls

Comparing only recipient counts also misses risk. Remove 1 colleague and add 1 external collaborator, and the total is still 12. Even with matching snapshots, an API that can only send to the group's current membership can't honor what was approved.

::: details Try it · Can you send to the original snapshot if one recipient just lost read access?
Pause. The original snapshot defines the approved scope, but current access rules determine what can be delivered now. Under this example's whole-batch approval rules, even narrowing the scope requires renewed confirmation. If the business allows partial delivery, state that rule on the approval page in advance.
:::

## Solution {#decision}

1. The upstream approval service resolves the actual recipients and attachments, displays the list, report version, and action, and saves immutable snapshots. It is the authoritative source for approval and revocation status. Before issuing approval, it checks with the authorization service that the approver can approve this tenant, action, and scope. The audit record binds the approver, execution principal, tenant, operation ID, and validity period. In this example, if the approver loses the relevant approval authority, the upstream service revokes affected approvals for deliveries that haven't happened yet, even if the work has already been claimed.
2. At claim time, rebuild the request using a server-side identity. Reject fields such as extra CC recipients, and check approval status, validity period, current execution permission, and each recipient's access eligibility. Stop on any discrepancy. Don't expand or narrow the approved list.
3. In production, use a single database transaction to change “approved” to “claimed” conditionally on the operation ID and status. Only if the claim succeeds, write a unique pending send record based on the approved snapshots. A worker that fails to claim the operation reads its existing progress. Claiming once doesn't mean delivering externally once.
4. Just before delivery, reread authoritative approval status and current authorization. Verify that the approval hasn't been revoked or expired, the execution principal still has permission, and every recipient in the snapshot still has access. Send only after these checks pass, and only to the explicit list. If delivery times out or the receipt is unknown, reconcile with the downstream service using the original operation ID. Don't reclaim or blindly resend until the outcome is known.

## Example code

This example uses version numbers to represent the immutable report and list. `claim` matches the request against permission checks made at claim time and copies the approved snapshots into a pending send. `dispatch` doesn't reuse those checks. It verifies status, server time, and current authorization for the snapshot at delivery time. The upstream service is responsible for checking approval authority and handling its revocation. The code demonstrates only in-memory guards.

<<< @/problems/examples/q21-r12.test.mjs#approve{js}

## How to verify

### R12 · Regression test {#r12}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q21-r12.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q21-r12.test.mjs)

Expect **9 tests to pass**. In addition to the snapshot, field, and claim guards, the tests independently verify that the mock sender is never called if execution permission lapses after the claim, any recipient loses eligibility, or approval expires or is revoked. A single in-memory claim doesn't establish cross-process transactions, cross-service atomicity, or exactly-once external delivery. Production also needs integration tests for concurrent claims and reconciliation when receipts are unknown.

### C05 · Checklist for human approval {#c05}

```text
- [ ] The upstream service verifies the approver's authority, displays the specific report, attachments, and recipients, and enforces the revocation policy.
- [ ] The approval record binds the tenant, execution principal, action, immutable target, and operation ID.
- [ ] Claiming and creating the pending send happen in the same transaction, with a unique operation ID.
- [ ] Before delivery, independently recheck revocation, expiry, current execution permission, and eligibility for the entire recipient list.
- [ ] Downstream uses the verified snapshots and reconciles unknown receipts by original operation ID before taking further action.
```

## Further reading

See [Chapter 14 §14.5.3 Identity and authorization governance](/governance/chapter-14.html#_14-5-3-身份授权治理) and the [OWASP Transaction Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html). For interruptions after a claim, see [Q06: How to resume publishing a report](./q06-resume.md#decision).
