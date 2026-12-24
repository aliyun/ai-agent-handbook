import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Scalar exercise. Run this inside an atomic version check in real storage.
function merge(current, base, patch, reads = []) {
  const touched = new Set([...reads, ...Object.keys(patch)])
  for (const key of touched) {
    if (current.data[key] !== base.data[key]) throw Error('conflict: ' + key)
  }
  return { version: current.version + 1, data: { ...current.data, ...patch } }
}
// #endregion example

test('Q59 · 过期快照只能合并独立字段，依赖变化或同字段冲突要停下', () => {
  const base = { version: 7, data: {} }
  for (const [first, second] of [[{ stock: 3 }, { fee: 8 }], [{ fee: 8 }, { stock: 3 }]]) {
    const v8 = merge(base, base, first)
    assert.deepEqual(merge(v8, base, second), { version: 9, data: { stock: 3, fee: 8 } })
  }
  const stock = merge(base, base, { stock: 3 })
  assert.throws(() => merge(stock, base, { stock: 5 }), /conflict/)
  assert.throws(() => merge(stock, base, { fee: 8 }, ['stock']), /conflict/)
  assert.deepEqual(stock.data, { stock: 3 })
})
