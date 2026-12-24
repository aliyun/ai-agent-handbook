import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
function nextAttempt(job, now, event) {
  if (event.writeUnknown) return 'reconcile'
  if (event.partial) return 'interrupted'
  if (!event.safeToRetry) return 'stop'
  if (job.remaining <= 0 || now >= job.deadline) return 'exhausted'
  const wait = Math.max(event.retryAfter ?? 0, job.backoff)
  return now + wait + job.reserve <= job.deadline ? 'schedule' : 'exhausted'
}
// #endregion example

test('Q05 · 限流等待与下一次请求共用原截止时间', () => {
  const job = { deadline: 30, remaining: 2, backoff: 1, reserve: 2 }
  const rateLimit = { safeToRetry: true, retryAfter: 5 }
  assert.equal(nextAttempt(job, 23, rateLimit), 'schedule')
  const restored = JSON.parse(JSON.stringify(job))
  assert.equal(nextAttempt(restored, 24, rateLimit), 'exhausted')
  assert.equal(nextAttempt(restored, 31, rateLimit), 'exhausted')
  assert.equal(nextAttempt(job, 1, { partial: true }), 'interrupted')
  assert.equal(nextAttempt(job, 1, { writeUnknown: true }), 'reconcile')
  assert.equal(nextAttempt(job, 1, {}), 'stop')
})
