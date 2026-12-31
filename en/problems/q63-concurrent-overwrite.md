---
description: "First determine whether the two windows share one working directory. A shared directory calls for per-task worktrees or a repo lock with a baseline recheck; independent branches can merge cleanly yet remain semantically inconsistent, so validate version dependencies on the merged result. Acceptance must confirm that A's edits survive and B's edits take effect."
---

# Both agents committed successfully. Why were the changes still overwritten?

[Engineering Problem Library](./index.md) / Q63 · Multi-agent collaboration · Simulated case

::: tip What to check first
Ask one question first: did the two windows share the same working directory? With a shared directory, writing back a stale whole file silently undoes someone else's edits. With independent branches, Git can merge without conflicts while the release content stays inconsistent. The difference from [Q59](./q59-concurrent-state.md): Q59 covers parallel state writes inside a single agent; this question covers multiple agent processes, or mixed human-and-agent windows, writing to the same file tree.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R37 Regression test](#r37) · [C33 Checklist](#c33) · [Sources](#sources)

## Symptoms

Two session windows edit the same repository at the same time. Both commits succeed with no conflict warnings, yet in the final tree the earlier window's version bump has been quietly reverted, and the deployed artifact matches neither side's expectation. As requested in review, below is a real shared-working-directory incident (sanitized down to field values) plus a simulated independent-branch contrast.

### Field incident (shared working directory, sanitized real retrospective)

Both windows shared one working directory and both touched the version manifest `manifest.json`:

| Step | Window A | Window B |
| --- | --- | --- |
| Version each one read | Read `versionName=0.2.8`, intending to bump it to 0.2.9 | Had earlier read `versionName=0.2.8`, intending to change only `description` |
| Write order | Wrote first: whole-file write-back with `versionName=0.2.9`, other fields unchanged; commit succeeded | Wrote second: wrote back its **earlier stale snapshot**, changing only `description` and carrying `versionName` back to 0.2.8; commit succeeded |
| Final field values | — | `versionName=0.2.8` (A's bump undone), `description=new copy` (B's edit took effect) |

In the second commit's diff, `versionName` goes from 0.2.9 back to 0.2.8. B never meant to downgrade anything; it simply wrote its old snapshot back verbatim. Git saw the two commits touch different lines and reported no conflict — the overwrite happened at the semantic level.

### Simulated contrast (independent branches)

Branch one bumps the application version to v2; branch two still generates the release manifest from v1. The branches touch different files and merge cleanly, but the merged result contains a v2 application described by a v1 manifest. This class of problem is unrelated to directory sharing: validate version dependencies on the merged result and regenerate the manifest when needed.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Overlapping commit timelines in one repository with a shared working directory | Stale-snapshot whole-file write-back | Reconstruct the versions A and B each read and their write order, as in the table above |
| The later commit's diff reverts a field to its old value | Semantic overwrite, not an intentional edit | Check whether the writer's baseline was stale |
| Independent branches merge cleanly but the artifact is inconsistent | Semantic dependencies were not validated after merging | Regenerate or validate the manifest on the merged result |
| Another window is still running right now | Further collisions are still possible | Lock or split worktrees before making any more edits |

## Solution

**Shared working directory**: prefer an independent worktree and branch per task, physically isolating writes. When sharing is unavoidable, use a repo-scoped lock with three disciplines:

1. **Atomic acquisition**: write the lock record with exclusive creation (`O_EXC`) or `flock`, including the repo, holder session, baseline commit, and heartbeat timestamp; if the lock cannot be acquired, wait or switch tasks instead of writing anyway.
2. **Recovery after abnormal exit**: a lock may be reclaimed only once the holder process has exited or its heartbeat has timed out; the reclaimer must re-read the current baseline rather than trusting the one recorded in the stale lock.
3. **Baseline recheck before writing**: before any whole-file write-back, compare the current disk state or HEAD against the baseline recorded in the lock; on mismatch, re-read and re-edit instead of overwriting with the old snapshot.

**Independent branches**: validate the artifact semantically after merging — for example, assert that the manifest's generation baseline equals the application version — and regenerate the manifest on mismatch instead of accepting a textually clean merge.

## Verification {#verify}

Beyond checking that the second window cannot acquire the lock, verify three things at once: A's edits survive, B's edits take effect, and unrelated changes proceed in parallel.

**Acceptance criteria:** Shared directory: B is denied the lock with a clear message; if B bypasses the lock, the baseline recheck blocks the stale write-back. Lock recovery: after the holder exits abnormally, a new window reclaims the lock and re-reads the baseline. Independent worktrees: both A's and B's field edits take effect. Independent branches: a v2 application with a v1 manifest is judged inconsistent and must be regenerated.

### R37 · Atomic lock acquisition and recovery, baseline recheck blocking stale writes, semantic validation for independent branches {#r37}

The example below uses fixed inputs to verify the local decision logic. After connecting the real framework, you still need to follow the steps above to verify the full path.

<<< @/problems/examples/q63-r37.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q63-r37.test.mjs) from the repository root:

```sh
node --test problems/examples/q63-r37.test.mjs
```

### C33 · Checklist {#c33}

- Triage first: shared working directory or independent branches — the two paths differ.
- Prefer worktrees over sharing; add a lock only when sharing is unavoidable.
- Locks must be atomic, recoverable, and paired with a baseline recheck before writing.
- A conflict-free merge does not imply semantic consistency; validate version dependencies on the merged result.
- Acceptance must check all three: A's edits survive, B's edits take effect, unrelated changes proceed in parallel.

## Sources {#sources}

[ai-agent-handbook #46](https://github.com/aliyun/ai-agent-handbook/issues/46) (production retrospective)

In a real production setup, multiple human-and-agent windows shared a working directory on one repository, and a later stale-snapshot write reverted an earlier version bump while both sides reported successful commits. A repo-scoped anti-collision lock plus baseline recheck was installed afterward, with no recurrence. The version numbers and fields above are equivalent sanitized data; the independent-branch section is a simulated contrast. For parallel state writes inside a single agent, see [Q59](./q59-concurrent-state.md).

## Further reading

[Q59 · All parallel tasks succeeded. Why is one piece of the saved state missing?](./q59-concurrent-state.md) · [Q03 · The workflow shows success. How can you tell if the requested work is actually complete?](./q03-business-result.md) · [Back to the problem index](./index.md)
