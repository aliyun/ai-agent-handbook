import assert from 'node:assert/strict'
import test from 'node:test'
import { simulate, summarize } from './cost.mjs'

test('R10: direct routing baseline costs ten per success', () => {
  const ids = Array.from({ length: 10 }, (_, id) => id)
  assert.deepEqual(summarize(ids, ids.map(id => ({ id, accepted: true, charges: [8, 2] }))),
    { total: 100, passed: 10, unit: 10 })
})
test('R10: a lower bill can still mean a higher cost per accepted task', () => {
  assert.deepEqual(simulate(5, 2), { total: 90, passed: 8, unit: 11.25 })
})
test('R10: the break-even point depends on both counts', () => {
  for (let r = 0; r <= 10; r++) {
    for (let f = 0; f <= r; f++) {
      const { unit } = simulate(r, f)
      if (f === 10) assert.equal(unit, null)
      else assert.equal(Math.sign(unit - 10), Math.sign(r + f - 6))
    }
  }
})
test('R10: reject an incomplete cohort, duplicate or unknown task', () => {
  const a = { id: 'a', accepted: true, charges: [2] }
  for (const rows of [[a], [a, a], [a, { ...a, id: 'c' }]])
    assert.throws(() => summarize(['a', 'b'], rows))
  assert.throws(() => summarize(['a', 'a'], [a, a]))
})
test('R10: no invented charges or success labels', () => {
  for (const charges of [[], [-1], [NaN], [1, Number.MAX_SAFE_INTEGER]])
    assert.throws(() => summarize(['a'], [{ id: 'a', accepted: false, charges }]))
  assert.throws(() => summarize(['a'], [{ id: 'a', accepted: 'false', charges: [2] }]))
  assert.throws(() => simulate(2, 3))
})
