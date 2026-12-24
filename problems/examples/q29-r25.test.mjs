import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Exercise prices in tenths of a yuan per 1,000 tokens; no write surcharge.
function inputCost({ input, cached, includesCache }) {
  if (cached == null || typeof includesCache !== 'boolean') return null
  if (![input, cached].every(n => Number.isSafeInteger(n) && n >= 0)) throw Error('usage')
  const regular = includesCache ? input - cached : input
  if (regular < 0) throw Error('usage')
  return (regular * 20 + cached * 2) / 10000
}
// #endregion example

test('Q29 · 两种输入计量口径给出相同金额，未知命中量不冒充零', () => {
  const usage = { input: 10000, cached: 8000, includesCache: true }
  assert.equal(inputCost(usage), 5.6)
  assert.equal(inputCost({ input: 2000, cached: 8000, includesCache: false }), 5.6)
  assert.equal(inputCost({ ...usage, cached: 0 }), 20)
  assert.equal(inputCost({ ...usage, cached: undefined }), null)
  assert.throws(() => inputCost({ ...usage, cached: 11000 }), /usage/)
})
