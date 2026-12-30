import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Completion verdict for one round: only independent evidence counts.
// Text in the reply is never executed and never counts as evidence of execution.
function assessRound(round) {
  const { intent, response, executorEvents, sideEffects } = round
  const evidence = executorEvents.length > 0 || Object.values(sideEffects).some(Boolean)
  if (intent === 'explain') return { state: 'done', executeText: false }
  if (intent === 'execute' && evidence) return { state: 'done', executeText: false }
  const textOnly = response.content.every((block) => block.type === 'text')
  return {
    state: 'incomplete',
    reason: textOnly && response.stopReason === 'end_turn' ? 'tool-call-written-as-text' : 'no-evidence',
    executeText: false,
  }
}

// Retry is allowed only after reconciling prior external effects, within the attempt budget.
function planRetry({ attempts, maxAttempts, priorExternalOps }) {
  if (priorExternalOps.length > 0) return { action: 'reconcile-first', ops: priorExternalOps }
  if (attempts >= maxAttempts) return { action: 'hand-off-to-human' }
  return { action: 'retry', nextAttempt: attempts + 1 }
}
// #endregion example

const commandText = '我来创建目录并提交：Bash command mkdir -p build/out && git commit ...'

test('Q62 · 要求执行却只有正文命令：标未完成，不执行正文，触发受控重试', () => {
  const verdict = assessRound({
    intent: 'execute',
    response: { content: [{ type: 'text', text: commandText }], stopReason: 'end_turn' },
    executorEvents: [],
    sideEffects: { directoryCreated: false, commitCreated: false },
  })
  assert.equal(verdict.state, 'incomplete')
  assert.equal(verdict.reason, 'tool-call-written-as-text')
  assert.equal(verdict.executeText, false)
  assert.deepEqual(planRetry({ attempts: 0, maxAttempts: 2, priorExternalOps: [] }), {
    action: 'retry', nextAttempt: 1,
  })
})

test('Q62 · 反例：同样一段命令，用户只让写示例时正常结束，不重试不执行', () => {
  const verdict = assessRound({
    intent: 'explain',
    response: { content: [{ type: 'text', text: commandText }], stopReason: 'end_turn' },
    executorEvents: [],
    sideEffects: {},
  })
  assert.deepEqual(verdict, { state: 'done', executeText: false })
})

test('Q62 · 有真实工具事件或副作用才算完成', () => {
  const verdict = assessRound({
    intent: 'execute',
    response: { content: [{ type: 'tool_use', id: 'c1', name: 'Bash' }], stopReason: 'tool_use' },
    executorEvents: [{ type: 'tool_result', id: 'c1', ok: true }],
    sideEffects: { directoryCreated: true, commitCreated: true },
  })
  assert.equal(verdict.state, 'done')
})

test('Q62 · 重试前先核对已有外部操作，超限交人，不重复执行', () => {
  assert.deepEqual(
    planRetry({ attempts: 0, maxAttempts: 2, priorExternalOps: ['commit:a1b2c3'] }),
    { action: 'reconcile-first', ops: ['commit:a1b2c3'] },
  )
  assert.deepEqual(
    planRetry({ attempts: 2, maxAttempts: 2, priorExternalOps: [] }),
    { action: 'hand-off-to-human' },
  )
})
