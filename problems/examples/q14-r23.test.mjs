import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function retrieval(read) {
  const cache = new Map()
  return ({ tenant, user, epoch, allowed }, query) => {
    if (!tenant || !user || epoch == null || !allowed) throw Error('denied')
    const key = JSON.stringify([tenant, user, epoch, query])
    const rows = cache.get(key) ?? read({ tenant, user, query })
    if (rows.some(r => r.tenant !== tenant || r.user !== user)) throw Error('scope')
    cache.set(key, rows)
    return rows.map(r => r.tag)
  }
}
// #endregion example

test('Q14 · 缓存按授权域和版本分离，异常候选在交给模型之前拒绝', () => {
  const rows = ['A', 'B'].map(tenant => ({ tenant, user: '17', tag: tenant + '-private' }))
  // Personal-scope example: after a change, the trusted backend returns the new visible set.
  const lookup = retrieval(scope => rows.filter(r => r.tenant === scope.tenant && r.user === scope.user))
  const a = { tenant: 'A', user: '17', epoch: 1, allowed: true }
  assert.deepEqual(lookup(a, 'q'), ['A-private'])
  assert.deepEqual(lookup({ ...a, tenant: 'B' }, 'q'), ['B-private'])
  rows.shift()
  assert.deepEqual(lookup({ ...a, epoch: 2 }, 'q'), [])
  assert.throws(() => lookup({ ...a, allowed: false }, 'q'), /denied/)
  assert.throws(() => lookup({}, 'q'), /denied/)
  assert.throws(() => retrieval(() => rows)(a, 'q'), /scope/)
})
