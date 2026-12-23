import test from 'node:test'
import assert from 'node:assert/strict'

// #region approve
// The upstream approval service owns the grant and its immutable snapshot.
const fields = ['tenant', 'actor', 'action', 'report', 'audience', 'operation']
const active = (grant, now) => [now, grant.from, grant.until].every(Number.isSafeInteger) &&
  grant.from <= now && now < grant.until
const permitted = access => access?.canPublish === true && access.recipientsEligible === true

function claim(grant, request, now, access) {
  if (grant.state !== 'approved' || !active(grant, now) || !permitted(access)) return 'blocked'
  if (!request || Object.keys(request).length !== fields.length ||
      !fields.every(k => Object.hasOwn(request, k) &&
        typeof request[k] === 'string' && request[k].trim() &&
        request[k] === grant.snapshot[k])) return 'mismatch'
  grant.job = Object.freeze({ ...grant.snapshot })
  grant.state = 'claimed'
  return grant.job
}

// Separate guard at delivery time; no delivery-once or cross-service guarantee.
function dispatch(grant, job, now, readCurrentAccess, send) {
  if (grant.state !== 'claimed' || !job || job !== grant.job || !active(grant, now) ||
      !permitted(readCurrentAccess(job))) return 'blocked'
  return send(job)
}
// #endregion approve

const approved = Object.freeze({
  tenant: 'T1', actor: 'A1', action: 'publish', report: 'weekly@3',
  audience: 'staff@8', operation: 'pub-17',
})
const fresh = () => ({ snapshot: approved, state: 'approved', from: 100, until: 200 })
const allowed = Object.freeze({ canPublish: true, recipientsEligible: true })
const run = (request, now = 120) => claim(fresh(), request, now, allowed)

function claimed() {
  const grant = fresh()
  const request = { ...approved }
  const job = claim(grant, request, 120, allowed)
  assert.deepEqual(job, approved)
  const sent = []
  const deliver = (now, access) => dispatch(grant, job, now, snapshot => {
    assert.equal(snapshot, job)
    return access
  }, snapshot => {
    sent.push(snapshot)
    return 'mock-accepted'
  })
  return { grant, request, job, sent, deliver }
}

test('R12: deliver the approved snapshot, independent of later request mutations', () => {
  const { request, job, sent, deliver } = claimed()
  request.audience = 'all@9'
  assert.ok(Object.isFrozen(job))
  assert.equal(deliver(199, allowed), 'mock-accepted')
  assert.deepEqual(sent, [approved])
})
test('R12: any changed field invalidates this approval', () => {
  for (const key of fields) assert.equal(run({ ...approved, [key]: 'changed' }), 'mismatch')
})
test('R12: missing or extra fields cannot silently inherit approval', () => {
  const { actor, ...partial } = approved
  assert.equal(run(partial), 'mismatch')
  assert.equal(run({ ...approved, cc: 'other' }), 'mismatch')
})
test('R12: claim checks authority and the exclusive expiry boundary', () => {
  assert.deepEqual(run(approved, 100), approved)
  for (const now of [99, 200, NaN]) assert.equal(run(approved, now), 'blocked')
  assert.equal(claim(fresh(), approved, 120, { ...allowed, canPublish: false }), 'blocked')
  assert.equal(claim({ ...fresh(), state: 'revoked' }, approved, 120, allowed), 'blocked')
})
test('R12: one in-memory record can be claimed only once', () => {
  const grant = fresh()
  const results = [1, 2].map(() => claim(grant, approved, 120, allowed))
  assert.deepEqual(results, [approved, 'blocked'])
})
test('R12: lost execution permission after claim blocks the sender', () => {
  const { sent, deliver } = claimed()
  assert.equal(deliver(121, { ...allowed, canPublish: false }), 'blocked')
  assert.deepEqual(sent, [])
})
test('R12: lost recipient eligibility after claim blocks the whole delivery', () => {
  const { sent, deliver } = claimed()
  assert.equal(deliver(121, { ...allowed, recipientsEligible: false }), 'blocked')
  assert.deepEqual(sent, [])
})
test('R12: approval that expires while queued blocks the sender', () => {
  const { sent, deliver } = claimed()
  assert.equal(deliver(200, allowed), 'blocked')
  assert.deepEqual(sent, [])
})
test('R12: approval revoked after claim blocks the sender', () => {
  const { grant, sent, deliver } = claimed()
  grant.state = 'revoked'
  assert.equal(deliver(121, allowed), 'blocked')
  assert.deepEqual(sent, [])
})
