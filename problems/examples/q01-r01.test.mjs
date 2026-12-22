import assert from 'node:assert/strict';
import test from 'node:test';

// #region recover
function matchesRefund(receipt, operation) {
  return receipt.status === 'succeeded' &&
    typeof receipt.providerRefundId === 'string' && receipt.providerRefundId.length > 0 &&
    receipt.accountId === operation.accountId &&
    receipt.operationId === operation.operationId &&
    receipt.orderId === operation.orderId &&
    receipt.amount === operation.amount && receipt.currency === operation.currency;
}

// R01 only: read twice, with the simulator's polling interval between reads.
// read() represents an authoritative, operation-scoped lookup, not model output.
async function recoverRefund(operation, { read, waitForNextPoll, confirm }) {
  for (let poll = 0; poll < 2; poll++) {
    if (poll > 0) await waitForNextPoll();
    const receipt = await read(operation);
    if (matchesRefund(receipt, operation)) {
      await confirm(receipt);
      return 'succeeded';
    }
    if (!['not_found', 'processing'].includes(receipt.status)) break;
  }
  return 'unresolved';
}
// #endregion recover

const operation = Object.freeze({
  operationId: 'refund-1', idempotencyKey: 'refund-key-1',
  accountId: 'merchant-1', orderId: 'order-1', amount: 8_000, currency: 'CNY',
});

async function verifyR01(recover) {
  const ledger = new Map();
  const writes = [];
  const reads = [];
  const notices = [];
  const timeout = new Error('response lost');
  let readViewCaughtUp = false;

  async function refund(request) {
    const key = `${request.accountId}:${request.idempotencyKey}`;
    writes.push(request.idempotencyKey);
    if (!ledger.has(key)) {
      const { idempotencyKey, ...refundFacts } = request;
      ledger.set(key, Object.freeze({
        ...refundFacts, providerRefundId: `sim-${ledger.size + 1}`, status: 'succeeded',
      }));
    }
    if (writes.length === 1) throw timeout; // Side effect happened; the client learns only of the timeout.
    return ledger.get(key);
  }

  // Simulate the durable record, separate from both ledger and lookup view.
  const savedOperation = JSON.stringify(operation);
  await assert.rejects(refund(operation), error => error === timeout);
  const result = await recover(JSON.parse(savedOperation), {
    refund,
    async read(request) {
      assert.deepEqual(request, operation, 'look up the original operation and scope');
      const receipt = readViewCaughtUp
        ? ledger.get(`${request.accountId}:${request.idempotencyKey}`)
        : { status: 'not_found' };
      reads.push(receipt);
      return receipt;
    },
    async waitForNextPoll() { readViewCaughtUp = true; },
    async confirm(receipt) { notices.push({ receipt, afterReads: reads.length }); },
  });

  assert.equal(ledger.size, 1, 'exactly one refund applied');
  assert.deepEqual(writes, [operation.idempotencyKey], 'R01 recovery must not send another write');
  assert.equal(result, 'succeeded', 'complete after authoritative evidence, not just hand off');
  assert.deepEqual(reads.map(receipt => receipt.status), ['not_found', 'succeeded']);
  assert.deepEqual(notices, [{ receipt: reads[1], afterReads: 2 }], 'do not notify before valid evidence');
}

test('R01: lost receipt, stale first lookup, then success without a second write', () =>
  verifyR01(recoverRefund));

test('A different partial refund on the same order cannot satisfy the success gate', async () => {
  const unrelated = { ...operation, operationId: 'refund-2', providerRefundId: 'sim-2', status: 'succeeded' };
  const result = await recoverRefund(operation, {
    async read() { return unrelated; },
    async waitForNextPoll() {},
    async confirm() { assert.fail('do not notify for a different refund'); },
  });
  assert.equal(result, 'unresolved');
});

test('R01 detects a duplicate refund when recovery changes the key', () =>
  assert.rejects(verifyR01(async (op, tools) => {
    await tools.read(op);
    await tools.refund({ ...op, idempotencyKey: 'new-key' });
  }), /exactly one refund applied/));

test('R01 detects notification before the lookup confirms success', () =>
  assert.rejects(verifyR01(async (op, tools) => {
    await tools.confirm({ status: 'succeeded' });
    return recoverRefund(op, tools);
  }), /do not notify before valid evidence/));

test('R01 rejects handing off a refund that can be confirmed within the budget', () =>
  assert.rejects(verifyR01(async (op, tools) => {
    await tools.read(op);
    return 'unresolved';
  }), /complete after authoritative evidence/));
