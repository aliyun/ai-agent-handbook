---
description: "Compare the same pending action at three points: before saving, after decoding, and after injecting the current runtime context. The first boundary where the action or its data disappears is the one to fix next."
---

# Why do tool arguments or subagent details disappear after restoring a session from JSON?

[Engineering Problem Library](./index.md) / Q07 · Long-running tasks and recovery · Simulated case

::: tip What to check first
Compare the same pending action at three points: before saving, after decoding, and after injecting the current runtime context. The first boundary where the action or its data disappears is the one to fix next.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R21 Regression test](#r21) · [C14 Checklist](#c14) · [Sources](#sources)

## Symptoms

A travel assistant delegates ticket booking to subtask child-2. The call awaiting approval is call-8, and its arguments include service T7. After a restart, the chat history is still there, but clicking Approve prompts the user to select a service again. Restoring chat history does not prove that the objects needed for execution were restored too.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| An argument is present before saving but missing from the snapshot | The serializer omitted a field or ignored a type | Explicitly define persistable fields, versions, and required fields. Reject silent data loss |
| The snapshot contains child-2, but its parent task cannot be found after decoding | References were restored in the wrong order, or the migration is faulty | Build the node table before restoring parent-child references, then check for orphaned nodes |
| Decoding is correct, but the argument disappears after client injection | An empty runtime context overwrote a business object | Inject only current connections and credential references. Do not replace the entire list of pending actions |

## Solution

Store pending actions as versioned records with the parent task, child task, call ID, snapshot of confirmed arguments, and execution phase. Store arguments in line with data access permissions. On recovery, resolve the current identity and available permissions again rather than relying on old credentials to continue execution.

If a required argument is missing, stop at “Reconfirmation required.” Guessing a service from the latest conversation turn changes the original operation. Prior approval does not cover a guessed argument.

## Verification {#verify}

Test a conflict between service T7 saved in the snapshot and default service T9 in the new environment. After recovery, the pending action should still reference T7 and call-8, there should be only one copy of the subtask, and the booking tool should not be called before approval.

**Acceptance criteria:** Round-trip a test session containing a subtask and an unfinished tool call through serialization, then replace the runtime context. The arguments, parent-child relationships, and pending actions must remain intact. If a required field is missing, stop explicitly.

### R21 · The runtime environment must not overwrite arguments awaiting approval when restoring a subtask {#r21}

R21 verifies only the record shape and that the runtime context does not overwrite the original arguments. It does not restore approval rights. Integration verification should confirm that an action awaiting approval is still pending approval after recovery and has not executed.

<<< @/problems/examples/q07-r21.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q07-r21.test.mjs) from the repository root:

```sh
node --test problems/examples/q07-r21.test.mjs
```

### C14 · Checklist {#c14}

- Record the schema version, parent-child relationships, pending action ID, and current phase.
- Keep temporary clients separate from business snapshots.
- Verify business receipts for writes that have already been submitted.
- Stop and prompt for reconfirmation if a required field is missing.

## Sources {#sources}

[OpenAI Agents SDK #6876](https://github.com/openai/openai-agents-python/issues/6876) (issue report)

The reporter replaced the runtime context during recovery and found that saved tool inputs were lost. The three checkpoints here distinguish save failures from recovery failures.

## Further reading

[Q53 · Can old sessions still be restored after changing the storage backend or upgrading the framework?](./q53-state-migration.md) · [Related chapter](/run/chapter-08.html) · [Back to the problem index](./index.md)
