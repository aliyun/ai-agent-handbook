import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// One ordered delta stream, one authorized read-only call, synthetic terminal events.
function priceStream(events, lookup) {
  let state = 'waiting', json = '', id
  const seen = new Set()
  for (const e of events) {
    if (state !== 'waiting' || seen.has(e.seq)) continue
    seen.add(e.seq)
    if (e.kind === 'timeout' || e.kind === 'disconnect') return 'incomplete'
    if (e.kind === 'text') continue
    if (e.kind === 'start' && e.id && !id) { id = e.id; continue }
    if (!id || e.id !== id) return 'invalid'
    if (e.kind === 'delta') { json += e.data; continue }
    if (e.kind !== 'done') return 'invalid'
    let args
    try { args = JSON.parse(json) } catch { return 'invalid' }
    if (!args?.sku || !Number.isInteger(args.qty) || args.qty <= 0) return 'invalid'
    lookup(args)
    state = 'called'
  }
  if (state === 'called') return state
  return id ? 'incomplete' : 'no-call'
}
// #endregion example

test('Q51 · 空文本不结束消费，完整调用只处理一次，断流不执行', () => {
  const stream = [
    { seq: 1, kind: 'text', data: '' }, { seq: 2, kind: 'start', id: 'c7' },
    { seq: 3, kind: 'delta', id: 'c7', data: '{"sku":"A",' },
    { seq: 4, kind: 'delta', id: 'c7', data: '"qty":2}' }, { seq: 5, kind: 'done', id: 'c7' },
  ]
  const calls = [], lookup = args => calls.push(args)
  assert.equal(priceStream(stream.slice(0, 4), lookup), 'incomplete')
  assert.equal(priceStream(stream.slice(0, 1), lookup), 'no-call')
  assert.equal(priceStream([...stream.slice(0, 4), { seq: 5, kind: 'timeout' }], lookup), 'incomplete')
  assert.equal(priceStream([...stream.slice(0, 3), { seq: 4, kind: 'disconnect' }], lookup), 'incomplete')
  assert.equal(priceStream([...stream.slice(0, 3), stream[4]], lookup), 'invalid')
  assert.equal(priceStream([...stream, stream[4]], lookup), 'called')
  assert.deepEqual(calls, [{ sku: 'A', qty: 2 }])
})
