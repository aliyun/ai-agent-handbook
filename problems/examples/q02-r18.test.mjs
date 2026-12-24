import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function collect(read, limit) {
  const seen = new Set(), ids = new Set()
  let cursor = 'start'
  while (seen.size < limit) {
    if (seen.has(cursor)) return { ids: [...ids], stop: 'cycle' }
    seen.add(cursor)
    const page = read(cursor)
    for (const id of page.ids) ids.add(id)
    if (page.next == null) return { ids: [...ids], stop: 'end' }
    cursor = page.next
  }
  return { ids: [...ids], stop: 'budget' }
}
// #endregion example

test('Q02 · 固定快照翻页只访问新游标，独立限制总调用数', () => {
  const pages = { start: { ids: ['A'], next: 'p2' }, p2: { ids: ['B'] } }
  const read = cursor => pages[cursor]
  assert.deepEqual(collect(read, 3), { ids: ['A', 'B'], stop: 'end' })
  pages.p2 = { ids: ['A'], next: 'start' }
  assert.deepEqual(collect(read, 3), { ids: ['A'], stop: 'cycle' })
  assert.equal(collect(read, 1).stop, 'budget')
  assert.equal(collect(() => assert.fail('unexpected read'), 0).stop, 'budget')
})
