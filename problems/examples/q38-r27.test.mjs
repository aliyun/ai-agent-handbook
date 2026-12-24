import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// This adapter receives and returns half-open Unicode code point offsets.
function locate(parts, separator, id, start, end) {
  const index = parts.findIndex(p => p.id === id)
  if (index < 0 || start < 0 || end <= start || end > [...parts[index].text].length) {
    throw Error('invalid range')
  }
  const offset = parts.slice(0, index).reduce((n, p) => n + [...p.text, ...separator].length, 0)
  const document = parts.map(p => p.text).join(separator)
  return [...document].slice(offset + start, offset + end).join('')
}
// #endregion example

test('Q38 · 引用重新定位覆盖表情、换行和拼接顺序', () => {
  const a = { id: 'A', text: '普通件三日' }, b = { id: 'B', text: '加急件次日' }
  for (const parts of [[a, b], [b, a], [{ ...a, text: '📦' + a.text }, b]]) {
    for (const sep of ['\n', '\r\n']) assert.equal(locate(parts, sep, 'B', 0, 5), b.text)
  }
  assert.notEqual(locate([a, b], '\n', 'A', 0, 5), b.text)
  assert.throws(() => locate([a], '\n', 'B', 0, 5), /invalid range/)
})
