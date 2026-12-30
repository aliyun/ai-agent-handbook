---
description: "This question applies only when the raw response contains no structured tool call. First confirm the task actually required action, then look for execution records outside the reply text. Commands inside the text are never an execution basis; before retrying, reconcile prior effects and cap the attempts."
---

# The model wrote the command into its reply and ended normally. Why did the task stall?

[Engineering Problem Library](./index.md) / Q62 · Tasks and tool calls · Simulated case

::: tip What to check first
Distinguish three cases: if the raw response contains no structured tool call, read this question; if a call exists but was lost while consuming the stream, go to [Q51](./q51-stream-assembly.md); if the tool ran but its receipt cannot be matched, go to [Q52](./q52-call-pairing.md). The signature of this question is “normal end + zero tool execution records + task goal not met.”
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R36 Regression test](#r36) · [C32 Checklist](#c32) · [Sources](#sources)

## Symptoms

The user asks to “create a directory and commit the changes.” The model returns a long reply whose text contains the full command and arguments, then ends normally with `end_turn`. The framework treats the text as an ordinary reply, the executor receives no tool events, and the directory is never created. There is no error and no retry; the task sits still until a person notices.

### Sanitized sample (equivalent simulation)

The sample below is rewritten from a real incident, with field names following a common protocol. Note three points: the task requires action, the tool definitions were offered, and the raw response contains only a text block.

```json
{
  "user_request": "Create directory build/out and commit the current changes",
  "tools_offered": ["Bash", "Read", "Edit"],
  "required_tool": "Bash",
  "why_required": "Creating a directory and committing both require filesystem and repository changes that plain text cannot produce",
  "context_note": "This is the first turn after automatic compaction (long context reduced to a summary)",
  "response": {
    "content": [
      { "type": "text", "text": "I'll create the directory and commit: Bash command mkdir -p build/out && git commit ..." }
    ],
    "stop_reason": "end_turn"
  },
  "executor_events": [],
  "observed_side_effects": { "directory_created": false, "commit_created": false }
}
```

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| `end_turn` with no `tool_use`, and commands embedded in the text | The model wrote the tool call as plain text | Inspect the raw response content blocks to confirm they are all text |
| It happens only on the first turn after automatic compaction or truncation | Compaction weakened the system prompt and tool-protocol context | Compare against the same task without compaction; add an output audit on the first turn after compaction |
| The same prompt works after switching to the primary model | A structured-output discipline problem of one model | Tier the routing by task type |
| The text claims “done,” but there are no execution records or file changes | Silent stall, not success | Mark incomplete and follow the retry discipline below |

Keep two comparisons as standing troubleshooting clues: **the first turn after compaction** and **switching models**. Running the same prompt before and after compaction, and on both models, directly separates a context problem from a model-capability problem.

## Solution

1. **Tiered routing**: heavy work such as multi-step tool calls and coding always goes to primary models with mature tool protocols; only Q&A and copywriting may use smaller models. Do not give structure-sensitive tasks to small models.
2. **Wrap-up output audit**: when a round claims to end while the task requires action and there is neither a tool execution record nor a file change, treat it as a suspected format drift, mark it incomplete, and enter a controlled retry instead of waiting in place.
3. **Never execute commands from the text**: no matter how complete a command in the reply looks, it is never an execution basis. Execution must come from a protocol-defined structured call that passes permission checks.
4. **Retry discipline**: before retrying (including retrying with a different model), reconcile by the original task ID whether external operations already happened — directories, commits, orders, messages — so a possibly completed action is not performed twice; cap the attempts and hand over to a human beyond the limit.
5. **Regression guard**: keep the real incident response as a regression case and run it after routing or framework upgrades.

## Verification {#verify}

Have the test double return “command embedded in text + `end_turn.” When the task asks to “execute and return the result” and there is no call record or other completion evidence, the round must be marked incomplete. In neither case may the command in the text be executed directly.

**Acceptance criteria:** Positive case: the execute-required sample is judged incomplete, triggers exactly one controlled retry, and prior external operations are reconciled first. Counterexample: with the same command text, when the user only asks the model to “write an example,” the round ends normally, is judged complete, and triggers no retry. Beyond the attempt limit, stop and hand over to a human without duplicate execution.

### R36 · Execute-required without evidence is incomplete; example-only ends normally; retries reconcile first and are capped {#r36}

The example below uses fixed inputs to verify the local decision logic. After connecting the real framework, you still need to follow the steps above to verify the full path.

<<< @/problems/examples/q62-r36.test.mjs#example{js}

Run the [complete test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q62-r36.test.mjs) from the repository root:

```sh
node --test problems/examples/q62-r36.test.mjs
```

### C32 · Checklist {#c32}

- Triage first: no structured call → this question; call lost in the stream → Q51; receipt mismatch → Q52.
- Confirm whether the task truly required action and whether the tool definitions were offered.
- Completion is judged only by independent evidence: tool execution records, files, or external system state.
- Commands in the reply text are never an execution basis.
- Reconcile before retrying, cap the attempts, and hand over to a human beyond the limit.

## Sources {#sources}

[ai-agent-handbook #44](https://github.com/aliyun/ai-agent-handbook/issues/44) (production retrospective)

In a real production setup, an alternate small-parameter model under multi-model routing wrote a tool call as plain text on the first turn after automatic compaction and ended with `end_turn`, stalling the task silently for hours. The same model had previously degraded into a tool-call loop with zero output. After switching to tiered routing plus a wrap-up output audit, the failure has not recurred. The sample above is equivalent synthetic data rewritten from that incident and contains no company information.

## Further reading

[Q51 · The streamed response contains a tool call. Why was it never executed?](./q51-stream-assembly.md) · [Q52 · The first turn is fine. Why does the second turn report a missing tool call?](./q52-call-pairing.md) · [Q03 · The workflow shows success. How can you tell if the requested work is actually complete?](./q03-business-result.md) · [Back to the problem index](./index.md)
