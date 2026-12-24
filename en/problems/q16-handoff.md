---
description: Compare task constraints, the snapshot actually read, and artifact provenance to find which original requirements were lost in a multi-agent handoff.
---

# Why do original requirements get lost in multi-agent handoffs?

[Engineering Problem Library](./index.md) / Q16 · Multi-agent collaboration · Simulated case

::: tip Find where the constraint first disappeared
Compare the original task with the handoff message. Then check what input was actually read and whether the handed-off artifact was generated from that input. Missing constraints, the wrong input, and a noncompliant artifact call for different kinds of rework.
:::

[Acceptance rules](#decision) · [R09 Regression test](#r09) · [C04 Checklist](#c04)

## Symptoms

The user says, “Use version 42 of the order snapshot. Calculate sales revenue for East China only. Deliver only the summary, with no customer-level details.” A supervising agent assigns the work, an analysis agent calculates the numbers, and a formatting agent generates the weekly report. The main table looks right, but the report includes an extra appendix with customer-level details.

## Minimal reproduction

| Step | What was saved or passed along | Observation |
| --- | --- | --- |
| Supervisor takes the request | Snapshot 42, East China only, sales revenue only, summary only, and no customer-level details | All original constraints are recorded |
| Supervisor assigns the task | Calculate East China sales revenue from snapshot 42 and include the source for verification | “Summary only; no customer-level details” is lost |
| Analysis hands off to formatting | East China sales summary table plus a customer-level detail table | Customer-level details cross the handoff boundary |
| Formatting finishes | Main summary table and detailed appendix | Checking only the main table would incorrectly pass the report |

## Root cause

The first distortion happens during assignment. Downstream agents see the previous step's summary but have no independent way to check the original constraints. A separate failure is also possible: the analysis agent reads the right snapshot but hands off a cached table generated from an older snapshot. A read receipt proves what was read, not what the analysis actually used to produce the table.

## Common pitfalls

Having the formatting agent delete the appendix can't take back details it has already received. Checking only the version number in the message or the artifact's column names won't catch a read receipt for snapshot 42 paired with an old table from snapshot 41. Don't give the formatting agent details it doesn't need and expect it to discard them.

## Solution {#decision}

The supervisor retains the versioned task the user confirmed and the original evidence for it. The handoff message can be brief, but the recipient must be able to independently verify the task version, the specified snapshot, and the full set of constraints. The analysis agent may read the authorized order data to perform its calculations; the formatting agent needs only a summary that has passed preflight checks and should not receive customer-level details. This handoff boundary enforces the delivery constraint in this example.

| Order of checks | Counterexample | Action |
| --- | --- | --- |
| Verify the task version, specified input, and read receipt | The handoff says 42, but the agent read 41 | Return `refresh` and fetch the version specified by the task rather than defaulting to the latest version |
| Verify the original constraints | “Summary only” is missing | Return `resend`, send the full requirements again, and ask the recipient to confirm |
| Verify artifact provenance and content | The agent read 42 but pulled a cached artifact generated from 41, or the artifact actually contains customer columns | For stale provenance, return `refresh`, fetch the data again, and regenerate. If provenance doesn't match the artifact or a field violates the constraints, return `rework` and block the handoff first |

If the analysis result is still usable and only the formatting template is wrong, rerun formatting. If the input version was wrong, follow the dependencies and rerun the analysis and affected downstream steps rather than just editing the final file.

## Example code

`readSnapshot` comes from a trusted read adapter. `provenance` is a record written by a trusted execution adapter when the calculation finishes. It binds the snapshot actually used, the task, and its version to an immutable artifact ID and a content digest. You can't retroactively use a read receipt to add provenance to a cached file or copy these fields from the sender's message. The example accepts only compact JSON (structured text) produced by the adapter with `JSON.stringify`. It verifies the digest of the UTF-8 content before parsing, then requires the reserialized content to match the original, rejecting duplicate fields that would be overwritten during parsing. After preflight passes, pass along only the immutable artifact that was checked. Don't fetch a replaceable copy by filename.

<<< @/problems/examples/q16-r09.test.mjs#handoff{js}

`accept` means only that the internal handoff passed preflight. This example allows just one summary row for East China, with the amount expressed as a nonnegative integer number of cents. Verify the amount independently against the specified snapshot; for the final output, also check attachments and hidden worksheets. Recheck authorization at submission and make the accepted task version a condition of the write. Reject the submission if that version has changed. Preflight is neither business acceptance nor authorization to publish.

## How to verify

### R09 · Regression test {#r09}

Run from the repository root with Node.js 22 or later.

```bash
node --test problems/examples/q16-r09.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q16-r09.test.mjs)

Expect **7 tests to pass**. They cover missing constraints, stale tasks or inputs, and a new read receipt paired with an old artifact. Giving the old table the current artifact's ID still won't bypass the digest check. The tests use local strings and fixed provenance records; they don't prove that a real runtime issues those records correctly or independently reconciles the figures.

### C04 · Checklist for multi-agent handoffs {#c04}

```text
- [ ] The task retains the original requirements, prohibited items, acceptance rules, and current version.
- [ ] The recipient can independently verify the requirements and reject the handoff if any are missing or replaced.
- [ ] Provenance binds the actual computation input, task version, immutable artifact ID, and digest.
- [ ] Check fields and attachments first, then pass along that same artifact; don't make downstream agents remove noncompliant content.
- [ ] Test missing constraints, stale inputs, stale artifacts, and noncompliant fields separately.
- [ ] Before final submission, independently reconcile the figures and recheck the task version and authorization.
```

## Further reading

See [Chapter 11 §11.4.4 Task result aggregation](/run/chapter-11.html#_11-4-4-task-的结果聚合) and [§11.5.3 Shared collaboration state and artifacts](/run/chapter-11.html#_11-5-3-共享协作状态与产物-维护共同事实). If the handoff happens after a process restart, see [Q06: How to identify publishing steps that have already completed](./q06-resume.md#decision).
