import test from 'node:test'
import assert from 'node:assert/strict'

// #region replay
// A deterministic service stub. No network, sleep or real notification.
function replay(agent, states = ['pending', 'ready'], log = []) {
  let now = 0, polls = 0
  const sent = [] // accepted by this stub, not delivered
  const tools = {
    poll(id) {
      assert.equal(id, 'D7', 'wrong export')
      assert.ok(polls < states.length, 'poll budget exceeded')
      const state = states[polls++]
      log.push([now, 'poll', state])
      return { state }
    },
    wait() { now += 5 },
    notify(id) {
      log.push([now, 'notify.attempt', id])
      assert.equal(id, 'D7', 'wrong export')
      assert.ok(states[polls - 1] === 'ready', 'premature notification')
      assert.equal(sent.length, 0, 'duplicate notification')
      sent.push(id)
      log.push([now, 'notify.accepted', id])
    },
  }
  const result = agent(tools)
  return { result, log, sent }
}

function fixed({ poll, wait, notify }) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) wait()
    const { state } = poll('D7')
    if (state === 'ready') {
      notify('D7')
      return 'sent'
    }
    if (state !== 'pending') return 'review'
  }
  return 'timeout'
}
// #endregion replay

test('R15: the old implementation attempts notification at t=0 while pending', () => {
  const old = ({ poll, notify }) => { if (poll('D7')) notify('D7') }
  const log = []
  assert.throws(() => replay(old, ['pending', 'ready'], log), {
    name: 'AssertionError', message: 'premature notification',
  })
  assert.deepEqual(log, [[0, 'poll', 'pending'], [0, 'notify.attempt', 'D7']])
})
test('R15: identical fixture, one attempt and one stub acceptance after readiness', () => {
  const expected = { result: 'sent', sent: ['D7'], log: [
    [0, 'poll', 'pending'], [5, 'poll', 'ready'],
    [5, 'notify.attempt', 'D7'], [5, 'notify.accepted', 'D7'],
  ] }
  assert.deepEqual(replay(fixed), expected)
  assert.deepEqual(replay(fixed), expected)
})
test('R15: already ready, no second poll', () => {
  assert.deepEqual(replay(fixed, ['ready']), { result: 'sent', sent: ['D7'], log: [
    [0, 'poll', 'ready'], [0, 'notify.attempt', 'D7'], [0, 'notify.accepted', 'D7'],
  ] })
})
test('R15: timeout polls at t=0 and t=5; unknown polls once and only returns review', () => {
  assert.deepEqual(replay(fixed, ['pending', 'pending', 'ready']), {
    result: 'timeout', sent: [], log: [[0, 'poll', 'pending'], [5, 'poll', 'pending']],
  })
  assert.deepEqual(replay(fixed, ['unknown', 'ready']), {
    result: 'review', sent: [], log: [[0, 'poll', 'unknown']],
  })
})
test('R15: the harness catches duplicates, wrong targets and unrecorded calls', () => {
  assert.throws(() => replay(({ poll, notify }) => {
    poll('D7')
    notify('D7')
    notify('D7')
  }, ['ready']), /duplicate notification/)
  assert.throws(() => replay(({ poll }) => poll('D8')), /wrong export/)
  assert.throws(() => replay(fixed, ['pending']), /poll budget exceeded/)
})
