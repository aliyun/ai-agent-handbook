import test from 'node:test'
import assert from 'node:assert/strict'

// #region trace
// Keys alias (traceId, spanId) pairs. Upstream is a selected business edge, not raw OTel data.
// The receipt comes from the publishing service, not from the span list.
const matches = (value, expected) => typeof value === 'string' && value.length > 0 && value === expected
function tracePath(spans, receipt) {
  const index = new Map()
  for (const span of spans) {
    if (!span.key || index.has(span.key)) return 'ambiguous'
    index.set(span.key, span)
  }
  if (!receipt?.publishKey || !receipt.task) return 'gap'
  const seen = new Set()
  const path = []
  let key = receipt.publishKey
  while (key) {
    if (seen.has(key)) return 'cycle'
    seen.add(key)
    const span = index.get(key)
    if (!span || span.task !== receipt.task) return 'gap'
    path.push(span)
    key = span.upstream
  }
  const steps = ['publish', 'worker', 'enqueue', 'intake']
  if (path.length !== steps.length || !steps.every((step, i) => step === path[i].step)) return 'gap'
  const [publish, worker, enqueue] = path
  return matches(publish.artifactVersion, receipt.artifactVersion) &&
    matches(worker.artifactVersion, publish.artifactVersion) &&
    matches(worker.attemptId, publish.workerAttemptId) &&
    matches(worker.messageId, enqueue.messageId) &&
    matches(worker.enqueueAttemptId, enqueue.attemptId) ? 'connected' : 'gap'
}
// #endregion trace

const receipt = { task: 'T7', publishKey: 'b/4', artifactVersion: 'daily@3' }
const spans = [
  { key: 'b/4', task: 'T7', step: 'publish', upstream: 'b/3', artifactVersion: 'daily@3', workerAttemptId: 'w-2' },
  { key: 'a/1', task: 'T7', step: 'intake' },
  { key: 'c/3', task: 'T7', step: 'worker', upstream: 'a/2', messageId: 'm-7', enqueueAttemptId: 'e-1', attemptId: 'w-1' },
  { key: 'd/4', task: 'T7', step: 'publish', upstream: 'd/3', artifactVersion: 'daily@4', workerAttemptId: 'w-3' },
  { key: 'b/3', task: 'T7', step: 'worker', upstream: 'a/2', messageId: 'm-7', enqueueAttemptId: 'e-1', attemptId: 'w-2', artifactVersion: 'daily@3' },
  { key: 'a/2', task: 'T7', step: 'enqueue', upstream: 'a/1', messageId: 'm-7', attemptId: 'e-1' },
  { key: 'd/3', task: 'T7', step: 'worker', upstream: 'a/2', messageId: 'm-7', enqueueAttemptId: 'e-1', attemptId: 'w-3', artifactVersion: 'daily@4' },
]
const check = (rows, trustedReceipt = receipt) => tracePath(rows, trustedReceipt)
const change = (key, patch) => spans.map(s => s.key === key ? { ...s, ...patch } : s)

test('R13: the trusted receipt selects the tail among shuffled retries', () => {
  assert.equal(check(spans), 'connected')
  assert.equal(check([...spans].reverse()), 'connected')
  assert.equal(check(spans, { ...receipt, publishKey: 'd/4' }), 'gap')
  assert.equal(check(spans, { ...receipt, publishKey: 'd/4', artifactVersion: 'daily@4' }), 'connected')
})
test('R13: other retries cannot repair a missing edge or producer span', () => {
  assert.equal(check(change('b/3', { upstream: null })), 'gap')
  assert.equal(check(spans.filter(s => s.key !== 'a/2')), 'gap')
  assert.equal(check(change('b/3', { upstream: 'a/1' })), 'gap')
})
test('R13: the selected path cannot cross task boundaries', () => {
  assert.equal(check(change('b/3', { task: 'T8' })), 'gap')
})
test('R13: ambiguous exports and cycles need investigation', () => {
  assert.equal(check([...spans, spans[1]]), 'ambiguous')
  assert.equal(check(change('b/3', { upstream: 'b/4' })), 'cycle')
})
test('R13: the receipt, publisher and producer must agree on the artifact version', () => {
  assert.equal(check(spans, { ...receipt, artifactVersion: 'daily@2' }), 'gap')
  assert.equal(check(change('b/3', { artifactVersion: 'daily@2' })), 'gap')
})
test('R13: the publish edge must point to the recorded consumer attempt', () => {
  assert.equal(check(change('b/4', { upstream: 'd/3', artifactVersion: 'daily@4' }),
    { ...receipt, artifactVersion: 'daily@4' }), 'gap')
})
test('R13: a consumer must match both the enqueued message and its enqueue attempt', () => {
  assert.equal(check(change('b/3', { messageId: 'm-8' })), 'gap')
  assert.equal(check(change('b/3', { enqueueAttemptId: 'e-2' })), 'gap')
})
