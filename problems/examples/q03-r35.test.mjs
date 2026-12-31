import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// The wrap-up gate compares agreed deliverables with independently verified evidence.
// It never runs git commit or git push itself, and it never executes shell text from the model reply.
function wrapUpGate(task) {
  const { deliverables, commitSha, localClean, remoteContains, remoteReachable, worklogHasTask, userStopped } = task
  const gaps = []
  if (userStopped) return { state: 'paused', gaps: ['user-stopped'], blockExit: false }
  if (deliverables.commit && !(commitSha && localClean)) gaps.push('commit')
  if (deliverables.push && commitSha) {
    if (!remoteReachable) return { state: 'pending-verify', gaps: ['remote-unreachable'], blockExit: false }
    if (!remoteContains) gaps.push('push')
  }
  if (deliverables.worklog && !worklogHasTask) gaps.push('worklog')
  if (gaps.length) {
    return {
      state: commitSha && gaps.length === 1 && gaps[0] === 'push' ? 'committed-not-pushed' : 'incomplete',
      gaps,
      blockExit: true,
    }
  }
  return { state: 'done', gaps: [], blockExit: false }
}
// #endregion example

test('Q03 收尾闸门 · 只要求本地补丁时没推送也能通过', () => {
  const verdict = wrapUpGate({
    deliverables: { commit: true, push: false, worklog: true },
    commitSha: 'a1b2c3', localClean: true, remoteContains: false, remoteReachable: true, worklogHasTask: true,
  })
  assert.deepEqual(verdict, { state: 'done', gaps: [], blockExit: false })
})

test('Q03 收尾闸门 · 明确要求推送时，工作区干净但远端没有本次提交', () => {
  const verdict = wrapUpGate({
    deliverables: { commit: true, push: true, worklog: true },
    commitSha: 'a1b2c3', localClean: true, remoteContains: false, remoteReachable: true, worklogHasTask: true,
  })
  assert.equal(verdict.state, 'committed-not-pushed')
  assert.deepEqual(verdict.gaps, ['push'])
  assert.equal(verdict.blockExit, true)
})

test('Q03 收尾闸门 · 远端无法核实时显示待核实，不误报完成也不拦退出', () => {
  const verdict = wrapUpGate({
    deliverables: { commit: true, push: true, worklog: true },
    commitSha: 'a1b2c3', localClean: true, remoteContains: false, remoteReachable: false, worklogHasTask: true,
  })
  assert.deepEqual(verdict, { state: 'pending-verify', gaps: ['remote-unreachable'], blockExit: false })
})

test('Q03 收尾闸门 · 用户主动停止时保留进度说明缺口，不自动提交推送、不反复阻止退出', () => {
  const verdict = wrapUpGate({
    deliverables: { commit: true, push: true, worklog: true },
    commitSha: null, localClean: false, remoteContains: false, remoteReachable: true, worklogHasTask: false,
    userStopped: true,
  })
  assert.deepEqual(verdict, { state: 'paused', gaps: ['user-stopped'], blockExit: false })
})

test('Q03 收尾闸门 · 日志缺本次任务编号同样被拦，且不误判为已提交未推送', () => {
  const verdict = wrapUpGate({
    deliverables: { commit: true, push: true, worklog: true },
    commitSha: 'a1b2c3', localClean: true, remoteContains: true, remoteReachable: true, worklogHasTask: false,
  })
  assert.equal(verdict.state, 'incomplete')
  assert.deepEqual(verdict.gaps, ['worklog'])
})
