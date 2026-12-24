---
description: Use shipment tracking to distinguish arguments you can verify, targets the user must choose, and requests you must pause.
---

# A tool is missing a required argument. Should you ask a follow-up or stop?

[Engineering Problem Library](./index.md) / Q04 · Tasks and tool calls · Simulated case

::: tip First identify what's missing
When tracking a shipment, fill in the order ID only if you have not yet asked the user and a complete, valid snapshot within the current request scope contains exactly one candidate. Once you ask, accept only a valid user choice from the snapshot they were shown.
:::

[Solution](#decision) · [R11 Regression test](#r11) · [C10 Checklist](#c10)

## Symptoms

The user says, “Can you see where yesterday's order is?” The shipment tracking tool requires an `orderId`. The agent finds two orders and picks the first one in the list. The tool correctly returns “Delivered,” but the order the user is waiting for is still in transit.

## Minimal reproduction

Fix the current user at U1, the request at `req-7`, and the date at yesterday in the store's time zone. Order A is a desk lamp bought in the morning; B is a book bought in the evening. Query once in chronological order, then again in reverse order.

| Order service result | Taking the first result | What to do instead |
| --- | --- | --- |
| A and B; all pages fetched | A | Ask which order the user means |
| B and A; all pages fetched | B | Still ask which order the user means |
| A; another page exists | A | Fetch the remaining pages before tracking any shipment |
| Only B; all pages fetched; no follow-up asked yet | B | Verify read permission, then track B |
| Follow-up asked; only A remains after refresh; user has not chosen | A | Pause; do not fill in A |

If changing only the sort order changes the answer, the system is treating list order as user intent.

## Root cause

Argument validation can detect a missing field or a wrong type. A and B are both valid order IDs, so validation cannot tell which order the user wants. You also need to know **where the candidates came from, whether the list is complete, and which order the user chose**.

## Common misconceptions

Asking the user to type a long order ID makes them supply information the system already has. Another mistake is reusing B from the last session. The user may be asking about a different store this time, so the earlier choice no longer applies.

::: details Try it: The user chose B, but only A remains after refresh. Can you track A instead?
No. When the user has explicitly chosen an order, verify that choice first. B may have disappeared because the filters changed or read permission changed. Say, “We can no longer verify the order you just selected,” and give the user a way to choose again.
:::

## Solution {#decision}

1. On the server, pin the query scope for the authenticated user and this request: the store, the start and end times calculated in the store's time zone, and the time zone itself all sit behind an opaque `scopeId`. The order service paginates within the same snapshot and marks it complete only after fetching all pages. If pagination fails, recover the query first; do not fill in a value or ask the user to choose based on partial results.
2. When there are multiple orders, show only the authorized details needed to tell them apart, such as “Do you mean the desk lamp you bought in the morning or the book you bought in the evening?” The server records the snapshot actually shown. The selection control returns a stable order ID and the snapshot ID. The server verifies them before recording the choice; it does not infer the choice from a row number.
3. When resuming the task, verify that the candidate snapshot and choice record agree on the user, request, and scope. The choice must refer to the same snapshot the user saw, which must still be valid and contain the order. If the snapshot expires or its version changes, ask the user to choose again. In this example, after one follow-up without a valid choice, send the user to the order selection page. Do not fill in an order even if only one remains after refresh.
4. In production, the shipment tracking tool must use the current authenticated identity at read time to verify that the order is still within the pinned scope and that read permission still holds. A complete snapshot is not authorization. Actions such as changing the address or canceling the order require separate confirmation of intent and permission.

## Example code

The server provides `request` (including `scopeId`, the `shownSnapshotId` for the snapshot displayed, and the verified `choice`), `lookup` comes from the order service, and `now` is the server time. The model cannot supply these values. `stop` pauses only this shipment tracking call. Asking only one follow-up is a product decision in this example.

<<< @/problems/examples/q04-r11.test.mjs#resolve{js}

## Verification

### R11 · Regression test {#r11}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q04-r11.test.mjs
```

[View the complete test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q04-r11.test.mjs)

Expect **6 tests to pass**. They cover a unique match, reordered candidates, scope mismatches or incomplete pagination, a choice that does not match the displayed snapshot, snapshot expiration, and refusing to fill in an order after a follow-up even when only one remains. The tests verify only the local decision guard. They do not simulate cross-service atomicity between order lookup, authorization, and shipment tracking. Pagination completeness and permission rechecks by the tool need separate integration verification.

### C10 · Checklist for tool arguments {#c10}

```text
- [ ] The server pins the authenticated user and scope for this request; scopeId corresponds to the store, start and end times, and time zone.
- [ ] Mark a snapshot complete only after fetching all authorized candidates within it; deduplicate by stable order ID.
- [ ] The UI shows only what is needed to tell orders apart; the choice is bound to the snapshot actually shown, which must still be valid.
- [ ] Pause after a follow-up if there is no valid choice; do not switch automatically to the only remaining order.
- [ ] The production tool rechecks scope and current permissions at read time; writes require separate confirmation and authorization.
```

## Further reading

See [Chapter 6 §6.2.2: Designing tools for agents](/build/chapter-06.html#_6-2-2-面向-agent-的-tool-设计). If you need to perform a write once the target is clear, see [Q21: How human approval constrains actual execution](./q21-approval.md#decision).
