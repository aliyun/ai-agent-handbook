import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
const minute = 60_000
function verify(reference, incident, queries) {
  const pending = reason => ({ status: '待核', reason })
  const { entity, start, end, snapshot } = incident
  if (!entity || !snapshot || ![start, end].every(t => Number.isSafeInteger(t) && t % minute === 0)
      || end <= start || !Number.isSafeInteger(end - start)
      || reference.entity !== entity || reference.snapshot !== snapshot
      || reference.start !== start || reference.end !== end) return pending('事件范围不符')
  if (!Number.isInteger(reference.bps) || reference.bps < 0 || reference.bps > 10000)
    return pending('标注无效')
  const query = queries.get(incident.query)
  if (!incident.query || reference.query !== incident.query || typeof query !== 'function')
    return pending('查询缺失或口径不符')
  let result
  try { result = query(incident) } catch { return pending('查询失败') }
  if (result?.complete !== true || !Array.isArray(result.rows)) return pending('数据不完整')
  const seen = new Set()
  let errors = 0n, requests = 0n
  for (const row of result.rows) {
    const { time, failed, total } = row ?? {}
    if (row?.entity !== entity || row.snapshot !== snapshot || !Number.isSafeInteger(time)
        || time < start || time >= end || time % minute || seen.has(time))
      return pending('窗口重复或范围不符')
    if (![failed, total].every(Number.isSafeInteger) || failed < 0 || failed > total)
      return pending('计数异常')
    seen.add(time)
    errors += BigInt(failed)
    requests += BigInt(total)
  }
  if (seen.size !== (end - start) / minute) return pending('缺少窗口')
  if (requests === 0n) return pending('无请求')
  if (requests > BigInt(Number.MAX_SAFE_INTEGER)) return pending('超出安全计数范围')
  const scaled = errors * 10_000n
  const bps = Number(scaled / requests + (2n * (scaled % requests) >= requests ? 1n : 0n))
  return { status: bps === reference.bps ? '通过' : '退回', bps,
    errors: Number(errors), requests: Number(requests) }
}
// #endregion example

// Synthetic minute buckets. The trusted event and the claim come from different inputs.
const start = Date.parse('2026-12-01T10:00:00Z')
const event = { entity: 'demo/checkout', start, end: start + 5 * minute,
  snapshot: 'snapshot-17', query: 'request-counts-v1' }
const claim = { entity: 'demo/checkout', start, end: start + 5 * minute,
  snapshot: 'snapshot-17', query: 'request-counts-v1', bps: 2500 }
const fixture = Array.from({ length: 5 }, (_, i) => ({
  snapshot: event.snapshot, entity: event.entity, time: start + i * minute, failed: 0, total: 40,
}))
function registry(rows, complete = true) {
  return new Map([['request-counts-v1', ({ entity, start, end, snapshot }) => ({
    complete, rows: rows.filter(r => r.entity === entity && r.snapshot === snapshot &&
      r.time >= start && r.time < end),
  })]])
}
test('Q61 · 五个窗口零错误，退回 25%，接受有证据的 0%', () => {
  const db = registry([...fixture, { ...fixture[0], time: event.end, failed: 40 }])
  assert.deepEqual(verify(claim, event, db), { status: '退回', errors: 0, requests: 200, bps: 0 })
  assert.equal(verify({ ...claim, bps: 0 }, event, db).status, '通过')
})
test('Q61 · 汇总分子分母，两个窗口不是等权平均', () => {
  const db = registry([{ ...fixture[0], failed: 1, total: 1 }, { ...fixture[1], total: 99 }])
  const range = { ...event, end: start + 2 * minute }
  assert.equal(verify({ ...range, bps: 100 }, range, db).status, '通过')
  assert.equal(verify({ ...range, bps: 5000 }, range, db).status, '退回')
})
test('Q61 · 零分母、缺窗、重复、异常计数和截断不能算零错误率', () => {
  const zero = { ...claim, bps: 0 }
  for (const [db, reason] of [
    [registry(fixture.map(r => ({ ...r, total: 0 }))), '无请求'],
    [registry(fixture.slice(1)), '缺少窗口'],
    [registry([fixture[0], ...fixture.slice(0, 4)]), '窗口重复或范围不符'],
    [registry([{ ...fixture[0], failed: 41 }, ...fixture.slice(1)]), '计数异常'],
    [registry(fixture, false), '数据不完整'],
    [registry(fixture, 'false'), '数据不完整'],
    [new Map([[event.query, () => ({ rows: fixture })]]), '数据不完整'],
  ]) assert.deepEqual(verify(zero, event, db), { status: '待核', reason })
})
test('Q61 · 核对实体、快照、查询和时间，证据异常时不评分', () => {
  for (const change of [{ entity: 'test/checkout' }, { snapshot: 'other' }, { start: start + minute },
    { end: start + minute }, { query: '' }, { bps: null }]) {
    assert.equal(verify({ ...claim, ...change }, event, registry(fixture)).status, '待核')
  }
  assert.equal(verify(claim, event, new Map()).reason, '查询缺失或口径不符')
  const offline = new Map([[event.query, () => { throw Error('timeout') }]])
  assert.equal(verify(claim, event, offline).reason, '查询失败')
})

test('Q61 · 只执行事件指定的查询，不采用标注指定的其他查询', () => {
  const calls = []
  const db = new Map(['request-counts-v1', 'attempt-counts-v1'].map(name => [name, () => {
    calls.push(name)
    return { rows: fixture, complete: true }
  }]))
  assert.deepEqual(verify({ ...claim, query: 'attempt-counts-v1' }, event, db),
    { status: '待核', reason: '查询缺失或口径不符' })
  assert.deepEqual(calls, [])
  assert.equal(verify({ ...claim, bps: 0 }, event, db).status, '通过')
  assert.deepEqual(calls, ['request-counts-v1'])
})

test('Q61 · 窗口数正确也必须拒收其他实体、快照或时间窗的记录', () => {
  for (const change of [{ entity: 'other/checkout' }, { snapshot: 'other' },
    { time: event.end }, { time: start - minute }, { time: start + 1 }]) {
    const db = new Map([[event.query, () => ({ complete: true,
      rows: [{ ...fixture[0], ...change }, ...fixture.slice(1)] })]])
    assert.deepEqual(verify({ ...claim, bps: 0 }, event, db),
      { status: '待核', reason: '窗口重复或范围不符' })
  }
})

test('Q61 · 用整数处理半基点及其两侧的舍入边界', () => {
  const range = { ...event, end: start + minute }
  const check = (failed, total, expected) => {
    const db = registry([{ ...fixture[0], failed, total }])
    assert.deepEqual(verify({ ...range, bps: expected }, range, db),
      { status: '通过', bps: expected, errors: failed, requests: total })
  }
  check(1, 32, 313) // 312.5 bps
  check(799_960_019_998, 800_000_019_999, 9999) // slightly below 9,999.5 bps
  check(799_960_000_001, 800_000_000_001, 10000) // slightly above 9,999.5 bps
})
