import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Expected IDs for comparison with real database adapters.
function expectedIds(rows, tenant, flag, from, until) {
  if (!tenant || typeof flag !== 'boolean' || !(from < until)) throw Error('invalid scope')
  return rows.filter(row => row.tenant === tenant && row.flag === flag &&
    row.at >= from && row.at < until).map(row => row.id).sort()
}
// #endregion example

test('Q56 · 用严格类型、时间边界和租户范围定义迁移对照结果', () => {
  const start = Date.parse('2026-06-01T00:00:00+08:00'), end = start + 86400000
  const rows = [false, 0, null, 'false', true, 1].map((flag, i) => ({ tenant: 'T', flag, at: start, id: i }))
  rows.push({ tenant: 'T', at: start, id: 6 }, { ...rows[0], tenant: 'U', id: 7 },
    { ...rows[0], at: end, id: 8 }, { ...rows[0], at: start - 1, id: 9 })
  assert.deepEqual(expectedIds(rows, 'T', false, start, end), [0])
  assert.deepEqual(expectedIds(rows, 'T', true, start, end), [4])
  assert.deepEqual(expectedIds(rows, 'T', false, end, end + 86400000), [8])
  assert.throws(() => expectedIds(rows, '', false, start, end), /scope/)
})
