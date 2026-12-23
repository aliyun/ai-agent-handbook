import assert from 'node:assert/strict'
import test from 'node:test'

// #region resume
// inspect reads the publisher's ledger. This function cannot publish.
async function recoverPublication(intent, epoch, { inspect, recordReceipt, saveIfCurrent }) {
  const receipt = await inspect(intent.operation)
  const fields = ['task', 'revision', 'operation', 'destination', 'digest']
  if (receipt?.status !== 'published' ||
      typeof receipt.id !== 'string' || !receipt.id.trim() ||
      !fields.every(k => intent[k] != null && intent[k] === receipt[k])) {
    return 'review'
  }
  await recordReceipt(receipt) // idempotent audit record for the original operation
  // The store checks intent, eligible state and execution epoch in the same write.
  return await saveIfCurrent(intent, epoch, receipt.id) ? 'recorded' : 'review'
}
// #endregion resume

const job = {
  task: 'weekly', revision: 3, operation: 'send-17',
  destination: 'team-A', digest: 'report-v3',
}
const published = { ...job, id: 'pub-52', status: 'published' }

function makeStore(deliveries) {
  const audit = new Map()
  const current = { ...job, epoch: 2, state: 'publishing', receiptId: null }
  return {
    audit, current,
    inspect: op => deliveries.find(item => item.operation === op),
    recordReceipt(receipt) {
      if (audit.has(receipt.operation)) assert.deepEqual(audit.get(receipt.operation), receipt)
      else audit.set(receipt.operation, receipt)
    },
    saveIfCurrent(intent, epoch, id) {
      if (current.epoch !== epoch || !Object.keys(job).every(k => current[k] === intent[k])) return false
      if (current.state === 'published') return current.receiptId === id
      if (current.state !== 'publishing') return false
      Object.assign(current, { state: 'published', receiptId: id })
      return true
    },
  }
}

test('R07: crash after publication, then two serial recoveries, one external delivery', async () => {
  const checkpoint = JSON.stringify({ intent: job }) // no receipt yet
  const deliveries = [published] // the publisher finished before the simulated crash
  const store = makeStore(deliveries)
  for (let i = 0; i < 2; i++) {
    assert.equal(await recoverPublication(JSON.parse(checkpoint).intent, 2, store), 'recorded')
  }
  assert.deepEqual([...store.audit], [['send-17', published]])
  assert.equal(store.current.state, 'published')
  assert.equal(store.current.receiptId, 'pub-52')
  assert.equal(deliveries.length, 1)
})

for (const status of [undefined, 'not_found', 'processing', 'unknown']) {
  test(`R07: ${status ?? 'empty lookup'} cannot advance the checkpoint`, async () => {
    assert.equal(await recoverPublication(job, 2, {
      inspect: () => status && { ...published, status }, recordReceipt: assert.fail, saveIfCurrent: assert.fail,
    }), 'review')
  })
}

test('R07: reject unrelated, incomplete or mismatched receipts', async () => {
  for (const key of ['task', 'revision', 'operation', 'destination', 'digest', 'id']) {
    assert.equal(await recoverPublication(job, 2, {
      inspect: () => ({ ...published, [key]: '' }), recordReceipt: assert.fail, saveIfCurrent: assert.fail,
    }), 'review')
  }
})

for (const [name, change] of [
  ['a new revision', { revision: 4 }],
  ['cancellation at the same revision', { state: 'cancelled' }],
  ['a replacement operation at the same revision', { operation: 'send-18' }],
  ['a new execution owner', { epoch: 3 }],
]) {
  test(`R07: ${name} keeps the old receipt for audit without advancing progress`, async () => {
    const store = makeStore([published])
    const { inspect } = store
    store.inspect = (op) => {
      Object.assign(store.current, change)
      return inspect(op)
    }
    const expected = { ...store.current, ...change }
    assert.equal(await recoverPublication(job, 2, store), 'review')
    assert.deepEqual([...store.audit], [['send-17', published]])
    assert.deepEqual(store.current, expected)
  })
}
