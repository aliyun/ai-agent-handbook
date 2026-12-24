import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// In-memory stand-ins for an atomic claim and a carrier receipt lookup.
function consumer(carrier, claims) {
  return async ({ operation, address, crash }) => {
    const previous = claims.get(operation)
    if (previous) {
      if (previous.address !== address) throw Error('conflicting intent')
      return carrier.get(operation) ?? 'reconcile'
    }
    claims.set(operation, { address })
    await Promise.resolve()
    carrier.set(operation, 'shipment-' + (carrier.size + 1))
    if (crash) throw Error('lost ack')
    return carrier.get(operation)
  }
}
// #endregion example

test('Q10 · 并发重复消息与提交后退出共用原发货回执', async () => {
  const carrier = new Map(), claims = new Map(), deliver = consumer(carrier, claims)
  let writes = 0
  carrier.set = (...args) => { writes++; return Map.prototype.set.call(carrier, ...args) }
  const job = { operation: 'ship-71', address: 'A' }
  const [first, second] = await Promise.allSettled([
    deliver({ ...job, message: 'm1', crash: true }), deliver({ ...job, message: 'm2' }),
  ])
  assert.equal(first.reason.message, 'lost ack')
  assert.equal(second.value, 'reconcile')
  const resumed = consumer(carrier, claims)
  assert.equal(await resumed(job), 'shipment-1')
  await assert.rejects(resumed({ ...job, address: 'B' }), /conflicting intent/)
  claims.set('ship-73', { address: 'A' })
  assert.equal(await resumed({ ...job, operation: 'ship-73' }), 'reconcile')
  assert.equal(writes, 1)
  assert.equal(await deliver({ ...job, operation: 'ship-72' }), 'shipment-2')
})
