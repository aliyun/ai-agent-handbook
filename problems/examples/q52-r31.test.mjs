import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function pair(calls, results) {
  const ids = new Set(calls.map(c => c.id))
  if (ids.size !== calls.length || calls.some(c => !c.id)) throw Error('bad calls')
  const byId = new Map()
  for (const r of results) {
    if (!ids.has(r.callId) || byId.has(r.callId)) throw Error('orphan or duplicate')
    byId.set(r.callId, r)
  }
  if (ids.size !== byId.size) throw Error('missing result')
  return calls.map(c => [c.city, byId.get(c.id).value])
}
// #endregion example

test('Q52 · 同名工具倒序返回后，恢复时按原调用 ID 配对', () => {
  const calls = [{ id: 'a', city: '北京' }, { id: 'b', city: '杭州' }]
  const b = { callId: 'b', value: 25 }, a = { callId: 'a', value: 18 }
  const history = JSON.parse(JSON.stringify({ calls, results: [b, a] }))
  assert.deepEqual(pair(history.calls, history.results), [['北京', 18], ['杭州', 25]])
  assert.throws(() => pair(calls, [b]), /missing result/)
  assert.throws(() => pair(calls, [b, b]), /duplicate/)
  assert.throws(() => pair(calls, [b, { ...a, callId: 'c' }]), /orphan/)
})
