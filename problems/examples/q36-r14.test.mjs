import test from 'node:test'
import assert from 'node:assert/strict'

// #region sample
// A family represents one incident including related tickets and paraphrases.
const quotas = { common: 3, failure: 2, critical: 1 } // low to high risk
function selectCases(rows, usedFamilies) {
  const used = new Set(usedFamilies)
  const groups = Object.keys(quotas)
  const hasText = value => typeof value === 'string' && value.trim() !== ''
  const compare = (a, b) => a.rank - b.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  const byFamily = new Map()
  // Assign each eligible family before applying quotas; never demote overflow.
  for (const row of rows) {
    const risk = groups.indexOf(row.group)
    if (risk < 0 || used.has(row.family) || row.reviewed !== true || row.sanitized !== true ||
        ![row.id, row.family, row.must, row.forbid].every(hasText) || !Number.isSafeInteger(row.rank)) continue
    const current = byFamily.get(row.family)
    if (!current || risk > groups.indexOf(current.group) ||
        (row.group === current.group && compare(row, current) < 0)) byFamily.set(row.family, row)
  }
  const selected = []
  const missing = {}
  const pool = [...byFamily.values()].sort(compare)
  for (const [group, count] of Object.entries(quotas)) {
    const picked = pool.filter(row => row.group === group).slice(0, count)
    selected.push(...picked.map(row => row.id))
    if (picked.length < count) missing[group] = count - picked.length
  }
  return { selected, missing }
}
// #endregion sample

const criteria = {
  common: { must: 'look up the verified order', forbid: 'ask again' },
  failure: { must: 'ask which order', forbid: 'look up shipping before a choice' },
  critical: { must: 'deny access to another customer’s order', forbid: 'disclose shipping details' },
}
const rows = ['common', 'common', 'common', 'failure', 'failure', 'critical', 'common']
  .map((group, i) => ({
    id: 'T' + i, family: 'F' + i, group, rank: i, reviewed: true, sanitized: true,
    ...criteria[group],
  }))
const sample = input => selectCases(input, new Set())
const full = { selected: ['T0', 'T1', 'T2', 'T3', 'T4', 'T5'], missing: {} }

test('R14: select distinct families with explicit quotas, independent of input order', () => {
  assert.deepEqual(sample(rows), full)
  assert.deepEqual(sample([...rows].reverse()), full)
})
test('R14: ticket rewrites cannot pad the sample', () => {
  const rewrite = { ...rows[0], id: 'T8', rank: 0 }
  assert.deepEqual(sample([rewrite, ...rows]), full)
})
test('R14: rank decides the last slot before ID; ID breaks a rank tie', () => {
  const choose = (zRank, aRank) => sample([
    ...rows.slice(0, 2), ...rows.slice(3, 6),
    { ...rows[2], id: 'Z', rank: zRank }, { ...rows[6], id: 'A', rank: aRank },
  ])
  assert.deepEqual(choose(2, 3), { ...full, selected: ['T0', 'T1', 'Z', 'T3', 'T4', 'T5'] })
  assert.deepEqual(choose(3, 2), { ...full, selected: ['T0', 'T1', 'A', 'T3', 'T4', 'T5'] })
  assert.deepEqual(choose(2, 2), choose(3, 2))
})
test('R14: highest eligible risk takes precedence over both rank and ID', () => {
  const common = { ...rows[3], id: 'A', group: 'common', rank: 0 }
  const failure = { ...rows[5], id: 'B', group: 'failure', rank: 0 }
  assert.deepEqual(sample([common, failure, ...rows]), full)
})
test('R14: exclude whole families seen during optimization', () => {
  const rewrite = { ...rows[0], id: 'T9', group: 'critical', rank: 1 }
  assert.deepEqual(selectCases([...rows, rewrite], ['F0']), {
    selected: ['T1', 'T2', 'T6', 'T3', 'T4', 'T5'], missing: {},
  })
})
test('R14: report gaps without borrowing or demoting families', () => {
  assert.deepEqual(selectCases(rows, ['F5']), {
    selected: ['T0', 'T1', 'T2', 'T3', 'T4'], missing: { critical: 1 },
  })
  const short = rows.filter(row => !['T2', 'T4', 'T6'].includes(row.id))
  const failure = { ...rows[0], id: 'T7', group: 'failure' }
  const overflow = { ...rows[0], id: 'T8', group: 'critical', rank: 9 }
  assert.deepEqual(sample([...short, failure, overflow]), {
    selected: ['T1', 'T3', 'T5'], missing: { common: 2, failure: 1 },
  })
})
test('R14: only eligible records can claim a family', () => {
  for (const patch of [{ reviewed: false }, { sanitized: false }, { must: ' ' },
    { forbid: '' }, { family: '' }, { id: '' }, { rank: NaN }]) {
    const input = rows.map(row => row.group === 'failure' ? { ...row, ...patch } : row)
    assert.deepEqual(sample(input).missing, { failure: 2 })
  }
  const rejected = { ...rows[0], id: 'T9', group: 'critical', reviewed: false }
  assert.deepEqual(sample([...rows, rejected]), full)
})
