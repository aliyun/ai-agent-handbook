---
description: Use fixed tool responses and a simulated clock for the export task, then use a premature notification to test both the original implementation and the fix.
---

# How do you turn a failed production trace into a repeatable regression test?

[Engineering Problem Library](./index.md) / Q41 · Failure analysis and regression testing · Simulated case

::: tip Fix the external conditions and let each implementation make its own decisions
Find the first incorrect action in the failed trace. Use controllable test doubles for tool responses, confirm that the old implementation fails at that point, and test the fix with the same inputs.
:::

[Solution](#decision) · [R15 Regression test](#r15) · [C09 Checklist](#c09)

## Symptoms

A user asks, “Notify me when the report export is complete.” The notification goes out, but when the user opens it, the file is still being generated. A developer copies the export ID from production and retries. Everything works: by the time they investigate, the file is already ready.

## Minimal reproduction

Use D7 as the example export task ID. In this simulated case, the first query in the failed trace returns `pending`. The second response, `ready`, is added to test the fixed path; it is not evidence that a real export became ready. The simulated clock starts at 0 seconds and advances 5 seconds before the second query. The notification double logs the attempt first and records acceptance only after validation passes. It does not message the user.

| Simulated time | Tool response | Old implementation | Fixed implementation |
| --- | --- | --- | --- |
| 0 seconds | `{ state: 'pending' }` | Attempts to notify for D7; the double rejects the attempt and triggers an assertion | Waits without attempting a notification |
| 5 seconds | `{ state: 'ready' }` | Already stopped at the previous step | Attempts to notify for D7 once; the double accepts |

The first incorrect action is the notification attempt at 0 seconds, when the state is still `pending`. Comparing the attempt time with the query state is enough to find it. You do not need to store the user's email address, file contents, or full conversation.

## Root cause

The old logic was `if (poll('D7'))`. In JavaScript, an object containing `pending` is still truthy. The query API returned a valid response, but the business state did not yet meet the conditions for sending a notification.

## Common pitfalls

If you replay all the original model decisions and tool calls verbatim, the new implementation never gets a chance to choose to wait. Conversely, if you only check whether the final reply says “export successful,” you miss premature or duplicate notification attempts.

::: details Try it · If you remove the notification call and pass the “no early notification” check, have you fixed the bug?
Not yet. Staying silent also satisfies that prohibition. Add a positive assertion: in a single replay, after the double returns `ready`, the implementation must attempt to notify for D7 once, and the double must accept. Also add a case that stays `pending` and require the implementation to stop once its budget is exhausted.
:::

## Solution {#decision}

1. Extract the segment of the original trace from the first query through the first notification attempt. Keep the request, tool protocol, state, and code version from that time. Label the `ready` response added to test the fix separately from the original observations.
2. Use local doubles to check tool targets and call counts. Fail immediately on an unrecorded query; never fall back to the real service. Use a virtual clock and log notification attempts separately from acceptance by the double.
3. Run the old logic once. Assert that it still attempts to notify for D7 after receiving `pending` at 0 seconds and that the double rejects it with `premature notification`. If it fails because of a wrong ID, a missing dependency, or exhausted responses, fix the test setup first.
4. Rerun the same scenario against the fix. Also test immediate readiness, continued waiting, and an unknown state. If the state stays `pending`, query only at 0 and 5 seconds, then return `timeout`. On `unknown`, query only once and return the manual-review state `review`. Do not query again, attempt a notification, or trigger an actual manual review workflow. Set real wait intervals and attempt limits according to the service contract.

## Example code

This example isolates the state check in one execution. The fixture supplies the query state; `ready` is not a value observed from the service. `notify.attempt` records a call attempt. `notify.accepted` and `sent` only mean the notification double accepted the attempt, not that anything was delivered. Duplicate-call assertions apply only within one replay and do not prove deduplication across real retries or process recovery.

<<< @/problems/examples/q41-r15.test.mjs#replay{js}

## Verification

### R15 · Regression test {#r15}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q41-r15.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q41-r15.test.mjs)

Expect **5 tests to pass**. The first catches the old implementation attempting a notification at 0 seconds before the export is ready. The second verifies that two independent replays have the same timeline. The remaining cases cover immediate readiness, a timeout after exactly two queries (at 0 and 5 seconds), one query on `unknown` followed by a review state, and whether the double rejects incorrect calls. Neither timeout nor an unknown state should trigger a notification attempt.

### C09 · Checklist for failure replay {#c09}

```text
- [ ] Label original observations separately from added simulated responses, and record versions for the inputs and protocol.
- [ ] Do not access production services during replay. Log write attempts separately from acceptance by the double.
- [ ] Confirm that the old implementation fails on the intended business assertion, not an environment error.
- [ ] The fixed implementation attempts exactly one notification, only after simulated readiness, and the double accepts it.
- [ ] Cover immediate readiness, timeout, unknown states, and duplicate notification attempts within a single replay.
```

## Further reading

See [Chapter 22, §22.6: Compare before and after on the same case to decide whether to adopt the candidate](/optimization/chapter-22.html#_22-6-查看同一道题的前后差异-决定是否采用候选). If a notification has already been sent but the receipt is missing, see [Q06: Resuming after an interruption](./q06-resume.md#decision).
