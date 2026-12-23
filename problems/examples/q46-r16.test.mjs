import test from 'node:test'
import assert from 'node:assert/strict'

// #region skill
// Trust only runtime events and structured receipts from verified adapters.
// Validate one attempt chain; upstream must split retries into separate chains.
function skillEvidence(events, target) {
  const keys = ['run', 'skill', 'revision', 'invocation', 'service']
  const hasId = value => typeof value === 'string' && value.trim() !== ''
  if (!keys.every(k => hasId(target[k])) ||
      !Number.isSafeInteger(target.windowStart) || !Number.isSafeInteger(target.windowEnd) ||
      target.windowStart >= target.windowEnd) return 'unknown'
  const matchesWindow = e => e.windowStart === target.windowStart && e.windowEnd === target.windowEnd
  const rows = events.filter(e => keys.every(k => e[k] === target[k]))
    .sort((a, b) => a.seq - b.seq)
  if (!rows.length) return 'unknown'
  const steps = ['loaded', 'lookup.started', 'lookup.finished']
  if (rows.length > steps.length || rows.some((e, i) => e.kind !== steps[i] ||
      !Number.isSafeInteger(e.seq) || (i > 0 && e.seq <= rows[i - 1].seq))) return 'inconsistent'
  const [, started, finished] = rows
  if (!started) return 'loaded'
  const { call } = started // a distinct ID for each lookup attempt
  if (!hasId(call) || !matchesWindow(started)) return 'inconsistent'
  if (!finished) return 'started'
  if (finished.call !== call || !matchesWindow(finished)) return 'inconsistent'
  const { receipt } = finished
  if (finished.ok !== true || typeof receipt !== 'object' || !hasId(receipt?.id)) return 'unconfirmed'
  const bound = ['run', 'invocation', 'service'].every(k => receipt[k] === target[k]) &&
    receipt.call === call && matchesWindow(receipt)
  return bound ? 'confirmed' : 'inconsistent'
}
// #endregion skill

const context = { run: 'R7', skill: 'triage', revision: 'v3', invocation: 'I8', service: 'cart' }
const window = { windowStart: 1760000000, windowEnd: 1760003600 } // [start, end), Unix seconds
const target = { ...context, ...window }
const receipt = { id: 'D9', run: 'R7', invocation: 'I8', service: 'cart', ...window, call: 'L2' }
const events = [
  { ...context, seq: 1, kind: 'loaded' },
  { ...target, seq: 2, kind: 'lookup.started', call: 'L2' },
  { ...target, seq: 3, kind: 'lookup.finished', call: 'L2', ok: true, receipt },
]
const check = rows => skillEvidence(rows, target)
const change = patch => [...events.slice(0, 2), { ...events[2], ...patch }]

test('R16: match a completed action using runtime sequence, not arrival order', () => {
  assert.equal(check([...events].reverse()), 'confirmed')
})
test('R16: text, loading, and starting alone cannot prove completion', () => {
  assert.equal(check([{ text: 'used triage v3' }]), 'unknown')
  assert.equal(check(events.slice(0, 1)), 'loaded')
  assert.equal(check(events.slice(0, 2)), 'started')
})
test('R16: do not borrow completion events across contexts', () => {
  for (const key of Object.keys(context)) assert.equal(check(change({ [key]: 'other' })), 'started', key)
})
test('R16: a matching finish event cannot vouch for a mismatched receipt', () => {
  for (const patch of [{ run: 'R8' }, { invocation: 'I9' }, { service: 'checkout' },
    { windowStart: window.windowStart - 1 }, { windowEnd: window.windowEnd + 1 }, { call: 'L4' }]) {
    assert.equal(check(change({ receipt: { ...receipt, ...patch } })), 'inconsistent', JSON.stringify(patch))
  }
})
test('R16: failed calls and missing or bare receipts do not confirm success', () => {
  assert.equal(check(change({ ok: false })), 'unconfirmed')
  for (const invalid of [undefined, null, 'D9', { ...receipt, id: '' }]) {
    assert.equal(check(change({ receipt: invalid })), 'unconfirmed')
  }
})
test('R16: reject broken or combined attempt chains; check split retries independently', () => {
  const retry = [
    { ...events[1], seq: 4, call: 'L4' },
    { ...events[2], seq: 5, call: 'L4', receipt: { ...receipt, id: 'D10', call: 'L4' } },
  ]
  for (const rows of [change({ call: 'L4' }), change({ windowEnd: window.windowEnd + 1 }),
    [events[0], { ...events[1], windowStart: window.windowStart - 1 }, events[2]],
    change({ seq: 2 }), change({ seq: 0 }), events.slice(1), [events[0], events[2]],
    [...events, events[2]], [...events, ...retry]]) assert.equal(check(rows), 'inconsistent')
  assert.equal(check([events[0], ...retry]), 'confirmed')
})
