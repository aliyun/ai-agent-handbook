import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function restore(json, runtime) {
  const snap = JSON.parse(json)
  if (snap.version !== 1 || !snap.root || !Array.isArray(snap.children)) return null
  const ids = new Set(), calls = new Set()
  for (const child of snap.children) {
    if (!child.id || ids.has(child.id) || child.parent !== snap.root) return null
    const call = child.pending
    if (!call?.id || calls.has(call.id) || !call.args?.train) return null
    ids.add(child.id)
    calls.add(call.id)
  }
  return { ...snap, client: runtime.client }
}
// #endregion example

test('Q07 · 恢复子任务时运行环境不能覆盖未批准的参数', () => {
  const child = { id: 'child-2', parent: 'p', pending: { id: 'call-8', args: { train: 'T7' } } }
  const encode = children => JSON.stringify({ root: 'p', version: 1, children })
  const runtime = { client: 'fresh', children: [], train: 'T9' }
  const result = restore(encode([child]), runtime)
  assert.deepEqual(result.children, [child])
  assert.equal(result.client, 'fresh')
  assert.equal(restore(encode([child, child]), runtime), null)
  assert.equal(restore(encode([{ ...child, parent: 'unknown' }]), runtime), null)
  assert.equal(restore(encode([{ ...child, pending: { id: 'call-8' } }]), runtime), null)
})
