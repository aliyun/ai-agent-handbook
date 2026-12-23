import assert from 'node:assert/strict'
import test from 'node:test'

// #region select
// Both inputs come from trusted adapters. Addresses are opaque references.
function selectAddress(request, override, profile) {
  const sameOwner = item => item && item.tenant === request.tenant &&
    item.user === request.user
  const usable = item => sameOwner(item) && item.verified === true &&
    item.from <= request.now && request.now < item.until &&
    typeof item.address === 'string' && item.address.trim().length > 0

  if (override !== undefined) {
    if (![request.id, request.orderId].every(id => typeof id === 'string' && id.trim()) ||
        !usable(override) || override.scope !== 'request' ||
        override.requestId !== request.id ||
        override.orderId !== request.orderId) return 'confirm'
    return { address: override.address, source: 'request' }
  }
  if (!usable(profile) || profile.scope !== 'profile' ||
      profile.revision !== request.profileRevision) return 'confirm'
  return { address: profile.address, source: 'profile' }
}
// #endregion select

const owner = { tenant: 'T1', user: 'U1' }
const req = { ...owner, id: 'A', orderId: 'order-1', now: 10, profileRevision: 7 }
const common = { ...owner, verified: true, from: 5, until: 20 }
const home = Object.freeze({ ...common, address: 'home', scope: 'profile', revision: 7 })
const hotel = { ...common, address: 'hotel', scope: 'request', requestId: 'A', orderId: 'order-1' }

test('R08: use the hotel once, then return to the original home profile', () => {
  const before = structuredClone(home)
  assert.deepEqual(selectAddress(req, hotel, home), { address: 'hotel', source: 'request' })
  assert.deepEqual(selectAddress({ ...req, id: 'B', orderId: 'order-2' }, undefined, home),
    { address: 'home', source: 'profile' })
  assert.deepEqual(home, before)
})

test('R08: a matching request ID cannot authorize an override for another order', () => {
  assert.equal(selectAddress({ ...req, orderId: 'order-2' }, hotel, home), 'confirm')
  for (const orderId of [undefined, '', ' ']) {
    assert.equal(selectAddress(req, { ...hotel, orderId }, home), 'confirm')
    assert.equal(selectAddress({ ...req, orderId }, { ...hotel, orderId }, home), 'confirm')
  }
  assert.equal(selectAddress({ ...req, id: undefined }, { ...hotel, requestId: undefined }, home), 'confirm')
})

test('R08: stale or invalid explicit instructions require confirmation, never silent fallback', () => {
  for (const patch of [{ requestId: 'B' }, { scope: 'profile' }, { until: 10 },
    { verified: false }, { address: ' ' }, { tenant: 'T2' }, { user: 'U2' }]) {
    assert.equal(selectAddress(req, { ...hotel, ...patch }, home), 'confirm')
  }
  assert.equal(selectAddress(req, null, home), 'confirm')
})

test('R08: a request-only value cannot be reused as the profile', () => {
  assert.equal(selectAddress(req, undefined, { ...hotel, revision: 7 }), 'confirm')
})

test('R08: refuse a different owner, stale revision or missing record', () => {
  for (const patch of [{ tenant: 'T2' }, { user: 'U2' }, { revision: 6 }, { verified: false }]) {
    assert.equal(selectAddress(req, undefined, { ...home, ...patch }), 'confirm')
  }
  assert.equal(selectAddress(req, undefined, undefined), 'confirm')
})

test('R08: the start time is inclusive and the expiry time is exclusive', () => {
  const at = now => selectAddress({ ...req, now }, undefined, home)
  assert.equal(at(4), 'confirm')
  assert.equal(at(5).address, 'home')
  assert.equal(at(20), 'confirm')
})
