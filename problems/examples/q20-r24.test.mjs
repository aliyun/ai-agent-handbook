import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Entries here have already passed authorization and content checks.
function confirm(waiting, approvals) {
  const ready = []
  for (const { run, branch, request } of approvals) {
    const match = waiting.find(w => w.run === run && w.branch === branch && w.request === request)
    if (match?.state !== 'waiting') continue
    match.state = 'ready'
    ready.push(branch)
  }
  return ready
}
// #endregion example

test('Q20 · 批量确认逐项核销且不误唤醒未批准的分支', () => {
  for (const order of ['ABB', 'BAB']) {
    const event = branch => ({ run: 'r7', branch, request: 'req-' + branch })
    const waiting = [...'ABC'].map(b => ({ ...event(b), state: 'waiting' }))
    assert.deepEqual(confirm(waiting, [{ ...event('C'), run: 'r6' }]), [])
    assert.deepEqual(confirm(waiting, [...order].map(event)).sort(), ['A', 'B'])
    assert.deepEqual(confirm(waiting, [event('B')]), [])
    assert.equal(waiting[2].state, 'waiting')
  }
})
