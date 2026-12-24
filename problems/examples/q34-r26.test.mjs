import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function align(ids, rows) {
  const byId = new Map(rows.map(r => [r.id, r]))
  if (new Set(ids).size !== ids.length || rows.length !== ids.length ||
      byId.size !== rows.length || ids.some(id => !byId.has(id))) {
    throw Error('batch mismatch')
  }
  return ids.map(id => byId.get(id).value)
}
// #endregion example

test('Q34 · 拒绝跨批错位和重复结果，允许同一批按 ID 重排', () => {
  const rows = ids => [...ids].map(id => ({ id, value: id.toLowerCase() }))
  assert.deepEqual(align(['A', 'B'], rows('BA')), ['a', 'b'])
  for (const [expected, actual] of [['AB', 'A'], ['CD', 'CDD'], ['AB', 'AC'], ['AB', 'AA'], ['AA', 'AB']]) {
    assert.throws(() => align([...expected], rows(actual)), /batch mismatch/)
  }
})
