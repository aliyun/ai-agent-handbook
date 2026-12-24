import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// The trial plan and critical tasks are frozen independently of both result lists.
function compare(plan, before, after, criticalMinimum) {
  const key = ({ task, trial, seed } = {}) => {
    if (typeof task !== 'string' || !task.trim() || !Number.isSafeInteger(trial) ||
        trial < 0 || !Number.isSafeInteger(seed)) throw Error('invalid trial key')
    return JSON.stringify([task, trial, seed])
  }
  const expected = new Set(plan.map(key))
  if (!expected.size || expected.size !== plan.length) throw Error('invalid trial plan')
  for (const [task, minimum] of criticalMinimum) {
    const trials = plan.filter(row => row.task === task).length
    if (!trials) throw Error('missing critical task in plan')
    if (!Number.isSafeInteger(minimum) || minimum < 1 || minimum > trials) throw Error('invalid minimum')
  }
  const index = rows => {
    const map = new Map()
    for (const row of rows) {
      const id = key(row)
      if (map.has(id) || ![0, 1].includes(row.reward)) throw Error('invalid trials')
      if (!expected.has(id)) throw Error('unexpected trial')
      map.set(id, row.reward)
    }
    if (map.size !== expected.size) throw Error('missing planned trial')
    return map
  }
  const base = index(before), next = index(after)
  const counts = { '00': 0, '01': 0, '10': 0, '11': 0 }, regressions = []
  const candidatePasses = new Map()
  for (const row of before) {
    const id = key(row)
    const pair = String(base.get(id)) + next.get(id)
    counts[pair]++
    if (next.get(id) === 1) candidatePasses.set(row.task, (candidatePasses.get(row.task) ?? 0) + 1)
    if (pair === '10') regressions.push(row)
  }
  const belowMinimum = [...criticalMinimum].filter(([task, minimum]) => (candidatePasses.get(task) ?? 0) < minimum).map(([task]) => task)
  const blocked = belowMinimum.length > 0 || regressions.some(r => criticalMinimum.has(r.task))
  return { counts, regressions, belowMinimum, blocked }
}
// #endregion example

test('Q47 · 按试次配对计算四格表，缺测或关键退化时阻止放行', () => {
  const plan = ['0', '1', '2', '3', '4'].map(task => ({ task, trial: 0, seed: 7 }))
  const make = rewards => plan.map((row, i) => ({ ...row, reward: rewards[i] }))
  const a = make([1, 0, 0, 1, 0]), b = make([0, 1, 1, 1, 0]).reverse()
  const critical = new Map([['0', 1]])
  const result = compare(plan, a, b, critical)
  assert.deepEqual(result.counts, { '00': 1, '01': 2, '10': 1, '11': 1 })
  assert.equal(result.blocked, true)
  assert.deepEqual(result.regressions, [a[0]])
  assert.equal(compare(plan, a, a, critical).blocked, false)
  const stableFailure = compare(plan, b, b, critical)
  assert.deepEqual(stableFailure.regressions, [])
  assert.deepEqual(stableFailure.belowMinimum, ['0'])
  assert.equal(stableFailure.blocked, true)
  assert.throws(() => compare(plan, a, b.slice(1), critical), /missing planned trial/)
  assert.throws(() => compare(plan, a.slice(0, -1), b.slice(1), critical), /missing planned trial/)
  assert.throws(() => compare(plan, a, [...b, b[0]], critical), /invalid trials/)
  assert.throws(() => compare(plan, a, [{ ...b[0], seed: 8 }, ...b.slice(1)], critical), /unexpected trial/)
  assert.throws(() => compare(plan, a, [{ ...b[0], seed: undefined }, ...b.slice(1)], critical), /invalid trial key/)
  assert.throws(() => compare(plan, a, b, new Map([['60', 1]])), /missing critical/)
})
