import assert from 'node:assert/strict'
import test from 'node:test'

// #region handoff
import { createHash } from 'node:crypto'
const digest = bytes => createHash('sha256').update(bytes, 'utf8').digest('hex')

// spec is canonical; provenance is read from the trusted execution record.
function checkHandoff(spec, packet, readSnapshot, artifact, provenance) {
  if (packet.task !== spec.task || packet.revision !== spec.revision ||
      packet.input !== spec.input || readSnapshot !== spec.input) return 'refresh'
  if (!Array.isArray(packet.rules) || packet.rules.length !== spec.rules.length ||
      !spec.rules.every(rule => packet.rules.includes(rule))) return 'resend'
  if (!provenance || provenance.task !== spec.task ||
      provenance.revision !== spec.revision || provenance.input !== spec.input) return 'refresh'
  if (!artifact?.id || provenance.artifactId !== artifact.id ||
      typeof artifact.bytes !== 'string' || provenance.digest !== digest(artifact.bytes)) return 'rework'

  let rows
  try { rows = JSON.parse(artifact.bytes) } catch { return 'rework' }
  if (!Array.isArray(rows) || rows.length !== 1) return 'rework'
  const [row] = rows
  if (row?.region !== spec.region || !Number.isSafeInteger(row.amount) || row.amount < 0 ||
      !Object.keys(row).every(key => spec.columns.includes(key))) return 'rework'
  // The adapter writes compact JSON. Reject raw bytes containing data lost in parsing.
  if (JSON.stringify(rows) !== artifact.bytes) return 'rework'
  return 'accept' // handoff precheck only; not business acceptance
}
// #endregion handoff

const spec = {
  task: 'sales', revision: 3, input: 'orders@42',
  rules: ['east-only', 'sales-only', 'aggregate-only'], region: '华东', columns: ['region', 'amount'],
}
const packet = { task: 'sales', revision: 3, input: 'orders@42', rules: [...spec.rules] }
const rows = [{ region: '华东', amount: 1200 }]
const artifact = { id: 'summary-42', bytes: JSON.stringify(rows) }
// Fixture for a record written by the computation adapter, independent of the packet.
const recordFor = (output, input = spec.input) => ({
  task: spec.task, revision: spec.revision, input, artifactId: output.id, digest: digest(output.bytes),
})
const provenance = recordFor(artifact)
const check = (change = {}, input = spec.input, data = artifact, record = provenance) =>
  checkHandoff(spec, { ...packet, ...change }, input, data, record)

function checkRows(data) {
  const output = { id: 'test-summary', bytes: JSON.stringify(data) }
  return check({}, spec.input, output, recordFor(output))
}

test('R09: a matching handoff is accepted independent of rule order', () => {
  assert.equal(check({ rules: [...spec.rules].reverse() }), 'accept')
})
test('R09: a correct report cannot hide a missing or substituted constraint', () => {
  for (const rules of [undefined, ['east-only', 'sales-only'], ['east-only', 'sales-only', 'other'],
    ['east-only', 'sales-only', 'sales-only']]) assert.equal(check({ rules }), 'resend')
})
test('R09: reject stale task, declared input or actual input', () => {
  for (const change of [{ task: 'other' }, { revision: 2 }, { input: 'orders@41' }])
    assert.equal(check(change), 'refresh')
  assert.equal(check({}, 'orders@41'), 'refresh')
})
test('R09: a successful read of snapshot 42 cannot validate an output from snapshot 41', () => {
  const stale = { id: 'summary-41', bytes: JSON.stringify([{ region: '华东', amount: 1100 }]) }
  assert.equal(check({}, spec.input, stale, recordFor(stale, 'orders@41')), 'refresh')
  assert.equal(check({}, spec.input, stale, provenance), 'rework')
  assert.equal(check({}, spec.input, { ...stale, id: artifact.id }, provenance), 'rework')
})
test('R09: missing provenance or a foreign task revision cannot pass', () => {
  for (const record of [null, { ...provenance, task: 'other' }, { ...provenance, revision: 2 }]) {
    assert.equal(check({}, spec.input, artifact, record), 'refresh')
  }
})
test('R09: a complete rule list cannot excuse an extra personal field or wrong region', () => {
  for (const patch of [{ region: '华南' }, { customer: 'example' }, { amount: -1 }])
    assert.equal(checkRows([{ ...rows[0], ...patch }]), 'rework')
})
test('R09: an empty or malformed report needs rework', () => {
  for (const data of [[], null, [null], [{}], [...rows, ...rows]]) assert.equal(checkRows(data), 'rework')
  const broken = { id: 'broken', bytes: '[' }
  const duplicate = { id: 'duplicate', bytes: '[{"region":"华东","amount":1100,"amount":1200}]' }
  for (const output of [broken, duplicate]) {
    assert.equal(check({}, spec.input, output, recordFor(output)), 'rework')
  }
})
