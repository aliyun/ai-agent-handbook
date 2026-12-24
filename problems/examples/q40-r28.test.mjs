import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function gate(required, results) {
  if (!required.length) throw Error('no required checks')
  const failed = [], unscored = []
  for (const name of required) {
    const result = results.get(name)
    if (result?.state !== 'ok' || !['pass', 'fail'].includes(result.label)) {
      unscored.push(name)
    } else if (result.label === 'fail') failed.push(name)
  }
  return { failed, unscored, evaluationReady: !failed.length && !unscored.length }
}
// #endregion example

test('Q40 · 所有必需评分项明确通过才放行，保留每个未评分原因', () => {
  const pass = { state: 'ok', label: 'pass' }, fail = { state: 'ok', label: 'fail' }
  const check = (a, b) => gate(['a', 'b'], new Map([['a', a], ['b', b]]))
  assert.equal(check(pass, pass).evaluationReady, true)
  assert.deepEqual(check(pass, fail), { failed: ['b'], unscored: [], evaluationReady: false })
  for (const bad of [undefined, null, { state: 'timeout', label: 'pass' }, { state: 'ok', label: 'false' }]) {
    assert.deepEqual(check(pass, bad), { failed: [], unscored: ['b'], evaluationReady: false })
    assert.deepEqual(check(fail, bad).failed, ['a'])
  }
})
