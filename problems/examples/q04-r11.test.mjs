import test from 'node:test'
import assert from 'node:assert/strict'

// #region resolve
// The server owns the request and recorded UI state; the order service owns the snapshot.
function resolveOrder(request, lookup, now) {
  const { requestId, user, scopeId, questionCount, shownSnapshotId, choice } = request
  const inScope = record => record?.requestId === requestId &&
    record.user === user && record.scopeId === scopeId
  if (!requestId || !user || !scopeId || !inScope(lookup) || lookup.status !== 'complete' ||
      !lookup.snapshotId || !Array.isArray(lookup.orders) ||
      ![now, lookup.expiresAt].every(Number.isSafeInteger) || now >= lookup.expiresAt) return 'stop'
  const candidates = new Set(lookup.orders)
  if ([...candidates].some(id => typeof id !== 'string' || !id.trim())) return 'stop'
  if (choice !== undefined) {
    if (questionCount !== 1 || !inScope(choice) ||
        choice.snapshotId !== shownSnapshotId || choice.snapshotId !== lookup.snapshotId ||
        !candidates.has(choice.orderId)) return 'stop'
    return { orderId: choice.orderId }
  }
  if (!candidates.size || questionCount !== 0) return 'stop'
  if (candidates.size > 1) return 'ask'
  return { orderId: [...candidates][0] }
}
// #endregion resolve

const binding = { requestId: 'req-7', user: 'U1', scopeId: 'sc-k7' }
const req = { ...binding, questionCount: 0 }
const list = { ...binding, status: 'complete', snapshotId: 's-1', expiresAt: 200, orders: ['A', 'B'] }
const asked = { ...req, questionCount: 1, shownSnapshotId: list.snapshotId }
const choice = { ...binding, snapshotId: list.snapshotId, orderId: 'B' }
const resolve = (request, lookup, now = 120) => resolveOrder(request, lookup, now)

test('R11: a unique verified match can fill a read-only lookup', () => {
  assert.deepEqual(resolve(req, { ...list, orders: ['A', 'A'] }), { orderId: 'A' })
})
test('R11: ambiguity requires one question, not an arbitrary first result', () => {
  for (const orders of [['A', 'B'], ['B', 'A']])
    assert.equal(resolve(req, { ...list, orders }), 'ask')
  assert.equal(resolve(asked, list), 'stop')
})
test('R11: a choice must belong to the user, request scope and displayed snapshot', () => {
  assert.deepEqual(resolve({ ...asked, choice }, list), { orderId: 'B' })
  for (const patch of [{ orderId: 'C' }, { user: 'U2' }, { requestId: 'req-6' }, { scopeId: 'sc-m2' }])
    assert.equal(resolve({ ...asked, choice: { ...choice, ...patch } }, list), 'stop')
  const refreshed = { ...list, snapshotId: 's-2' }
  assert.equal(resolve({ ...asked, choice }, refreshed), 'stop')
  assert.equal(resolve({ ...asked, choice: { ...choice, snapshotId: 's-2' } }, refreshed), 'stop')
})
test('R11: incomplete pages, empty results and foreign lookups never fill the field', () => {
  for (const patch of [{ status: 'partial', orders: ['A'] }, { orders: [] }, { orders: [' '] },
    { user: 'U2' }, { requestId: 'req-8' }, { scopeId: 'sc-m2', orders: ['A'] }])
    assert.equal(resolve(req, { ...list, ...patch }), 'stop')
  assert.equal(resolve({ ...asked, choice }, { ...list, status: 'partial' }), 'stop')
})
test('R11: an expired snapshot cannot fill the field or confirm a choice', () => {
  const single = { ...list, orders: ['A'] }
  assert.deepEqual(resolve(req, single, 199), { orderId: 'A' })
  assert.equal(resolve(req, single, 200), 'stop')
  assert.equal(resolve({ ...asked, choice }, list, 200), 'stop')
})
test('R11: once asked, a sole remaining order is never an automatic fallback', () => {
  const single = { ...list, snapshotId: 's-2', orders: ['A'] }
  assert.equal(resolve(asked, single), 'stop')
  assert.equal(resolve({ ...asked, choice }, single), 'stop')
})
