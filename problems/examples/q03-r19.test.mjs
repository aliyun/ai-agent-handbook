import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// receipt is the result of an authoritative, authenticated lookup, not an arbitrary callback.
// Execution status is recorded separately; a nonzero exit cannot override verified delivery.
function delivery(job, receipt) {
  if (job.state === 'done') return 'done'
  if (!receipt) return 'verify'
  if (!['id', 'version', 'target'].every(k => job[k] != null && job[k] === receipt[k])) {
    return 'mismatch'
  }
  if (receipt.status === 'delivered') return 'done'
  return receipt.status === 'queued' ? 'pending' : 'verify'
}
// #endregion example

test('Q03 · 仅匹配的最终送达回执可完成任务，延迟回调不回退', () => {
  const job = { exit: 0, id: 'send-72', version: 7, target: 'ops' }
  const ok = { ...job, status: 'delivered' }
  const waiting = { ...ok, status: 'queued' }
  assert.equal(delivery(job), 'verify')
  const errored = { ...job, exit: 1 }
  assert.equal(delivery(errored), 'verify')
  assert.equal(delivery(errored, ok), 'done')
  assert.equal(delivery(job, waiting), 'pending')
  assert.equal(delivery(job, { ...ok, version: 6 }), 'mismatch')
  assert.equal(delivery(job, { ...ok, target: 'test' }), 'mismatch')
  const state = delivery(job, ok)
  assert.equal(state, 'done')
  assert.equal(delivery({ ...job, state }, waiting), 'done')
})
