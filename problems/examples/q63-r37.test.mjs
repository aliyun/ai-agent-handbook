import assert from 'node:assert/strict'
import test from 'node:test'

// #region example
// Repo-scoped lock: atomic acquire, stale recovery, and a baseline recheck before writing.
// The lock record stores repo, holder session, baseline commit, and a heartbeat timestamp.
function acquireLock(locks, { repo, session, baseline, now, aliveSessions }) {
  const held = locks[repo]
  if (held && held.session !== session) {
    const stale = !aliveSessions.includes(held.session) || now - held.heartbeat > 60_000
    if (!stale) return { acquired: false, reason: `held-by-${held.session}` }
    // A crashed holder's lock is reclaimed only after its baseline is re-read by the new holder.
  }
  locks[repo] = { session, baseline, heartbeat: now }
  return { acquired: true }
}

// A whole-file write is allowed only when the on-disk baseline still equals the recorded one.
function checkBaseline(recorded, onDisk) {
  return recorded === onDisk ? 'write-allowed' : 'baseline-changed-re-read'
}

// Independent branches can merge textually clean yet still be semantically inconsistent.
function checkMergedRelease({ appVersion, manifestGeneratedFrom }) {
  return appVersion === manifestGeneratedFrom
    ? { state: 'consistent' }
    : { state: 'inconsistent', action: 'regenerate-manifest', expected: appVersion, actual: manifestGeneratedFrom }
}
// #endregion example

test('Q63 · 共享目录：第二个窗口拿不到锁，A 的修改保留', () => {
  const locks = {}
  const a = acquireLock(locks, { repo: 'app', session: 'A', baseline: 'c100', now: 0, aliveSessions: ['A', 'B'] })
  const b = acquireLock(locks, { repo: 'app', session: 'B', baseline: 'c100', now: 1000, aliveSessions: ['A', 'B'] })
  assert.equal(a.acquired, true)
  assert.deepEqual(b, { acquired: false, reason: 'held-by-A' })
  assert.equal(checkBaseline(locks.app.baseline, 'c100'), 'write-allowed')
})

test('Q63 · 写入前复核基线：B 若绕过锁，旧基线整文件回写被拦下', () => {
  // A 已把版本文件从 c100 推进到 c101（版本 0.2.8 → 0.2.9），B 还拿着 c100 的旧内容。
  assert.equal(checkBaseline('c100', 'c101'), 'baseline-changed-re-read')
})

test('Q63 · 异常退出后锁可恢复：持有者已死或心跳超时，新窗口重读基线后拿锁', () => {
  const locks = { app: { session: 'A', baseline: 'c100', heartbeat: 0 } }
  const b = acquireLock(locks, { repo: 'app', session: 'B', baseline: 'c101', now: 120_000, aliveSessions: ['B'] })
  assert.equal(b.acquired, true)
  assert.equal(locks.app.session, 'B')
  assert.equal(locks.app.baseline, 'c101')
})

test('Q63 · 独立 worktree：A、B 的修改都生效，互不相关的改动正常并行', () => {
  const base = { versionName: '0.2.8', description: '旧文案', note: '保持不变' }
  // A 在独立 worktree 改版本，B 在另一个独立 worktree 改说明，各自基于同一基线但只写自己的字段。
  const aWrites = { versionName: '0.2.9' }
  const bWrites = { description: '新文案' }
  const merged = { ...base, ...aWrites, ...bWrites }
  assert.deepEqual(merged, { versionName: '0.2.9', description: '新文案', note: '保持不变' })
})

test('Q63 · 独立分支模拟对照：合并无冲突但发布清单版本不一致，须重新生成', () => {
  assert.deepEqual(
    checkMergedRelease({ appVersion: 'v2', manifestGeneratedFrom: 'v1' }),
    { state: 'inconsistent', action: 'regenerate-manifest', expected: 'v2', actual: 'v1' },
  )
  assert.deepEqual(
    checkMergedRelease({ appVersion: 'v2', manifestGeneratedFrom: 'v2' }),
    { state: 'consistent' },
  )
})
