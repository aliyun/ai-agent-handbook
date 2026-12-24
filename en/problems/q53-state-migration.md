---
description: "Create an identifiable snapshot with the old version. Use a copy to test reading, appending, reading again, and rolling back. Opening the chat page is not enough to prove that a task can resume safely."
---

# Can old sessions resume after a storage backend change or framework upgrade?

[Engineering Problem Library](./index.md) / Q53 · Long-running tasks and recovery · Simulated case

::: tip What to check first
Create an identifiable snapshot with the old version. Use a copy to test reading, appending, reading again, and rolling back. Opening the chat page is not enough to prove that a task can resume safely.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C29 Checklist](#c29) · [Sources](#sources)

## Symptoms

Use the old backend to save a user request m1, a tool call m2, and an action p7 that is awaiting approval. After migration, the page shows both messages. But after appending m3 and reloading, only m3 remains. The initial read and subsequent persistence are using different semantics.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| History is already missing on the first read | Only deltas were copied; the baseline or parent checkpoint is missing | Rebuild the full event chain according to the source version and verify its order and ownership scope |
| Appending duplicates messages or leaves only the last one | Full snapshots and deltas are being merged inconsistently | Convert explicitly to the target format and rerun the migration to verify idempotency |
| The new version reads and writes correctly, but the old version cannot read the new format | The upgrade works only in one direction | Keep the old storage and delta records, and validate a viable rollback or forward-fix path |

## Solution

For each representative session type, record who owns the session, the ordered list of message IDs, pending work, tool receipts, and resource references. The migration should read according to an explicit source version and write the target version to a new location. If it encounters an unknown structure, pause migration for that session instead of converting internal objects to plain strings and saving them anyway.

Before cutover, identify the last synchronized sequence number. Either pause writes briefly and catch up on deltas, or verify that controlled incremental synchronization works. If you must roll back to a backup, reconcile new events and external actions since the cutover. Do not simply overwrite newer writes with an old copy.

## How to verify {#verify}

Append m3 to a copy and rerun the migration. Expect the three messages to stay in the same order and p7 to remain unexecuted. Then simulate a missing parent checkpoint. The migration should fail, and the original should still open in the old version.

**Acceptance criteria:** In an isolated environment, save with the old version, follow the upgrade path to read the session and append once, then verify the approved rollback path. If the versions are incompatible, refuse to overwrite the original in place and ensure the backup remains recoverable.

### C29 · Checklist {#c29}

- Verify the original snapshot and the recovery tools.
- Cover short sessions, long histories, and cases awaiting approval.
- Verify that the first read, append, reread, and migration rerun all succeed.
- Make sure rollback covers deltas and external actions after cutover.

## Sources {#sources}

[LangGraph #10153](https://github.com/langchain-ai/langgraph/issues/10153) (bug report)

The report describes lost history or exposure of internal formats when the message channel representation changes. The upgrade procedure here also applies to changing checkpoint backends.

## Further reading

[Q50 · Why do old sessions still fail after rolling back a model or Skill?](./q50-rollback-state.md) · [Related chapter](/run/chapter-08.html) · [Back to the problem index](./index.md)
