---
description: "Map the data dependencies first. If each step must wait for confirmation from the previous one and all operations share mutable state, give one agent decision authority."
---

# Which tasks are better handled by a single agent?

[Engineering Problem Library](./index.md) / Q17 · Multi-agent collaboration · Simulated case

::: tip What to check first
Map the data dependencies first. If each step must wait for confirmation from the previous one and all operations share mutable state, give one agent decision authority.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

Processing a return or exchange means verifying the order, checking eligibility, confirming the address, and generating a waybill, in that order. Splitting the work into four roles doesn't remove the waits and adds three state handoffs. By contrast, extracting compatible versions from four independent product documents gives you work that can actually run in parallel.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| Each step depends on the latest result of the previous one | Most of the time is spent on the dependency chain | Have one orchestrator run the steps in order and implement fixed rules directly as functions |
| Inputs can be partitioned and outputs share a format | Independent read-only work is possible | Try concurrent tool calls first, then test whether separate agents are needed for reasoning |
| Different branches frequently modify the same record | Coordination and conflicts are costly | Have branches submit proposals only, with one node validating and writing them |

## Solution

If the steps and rules are already known, start with a deterministic workflow. Use a single-agent baseline only if the task actually requires reasoning and judgment. Keep the tasks, available tools, total spending cap, timeouts, and acceptance rules fixed. Include dispatch, duplicate retrieval, merging, and rework in the multi-agent version's costs. Neither approach can drop timed-out tasks from its denominator.

Suppose each approach runs 20 tasks with a cap of 100 yuan. The single agent passes 18 tasks and spends 72 yuan, or 4 yuan per successful task. The parallel approach passes 17 tasks and spends 85 yuan, or 5 yuan per successful task. Even if the parallel approach cuts median latency from 12 seconds to 9 seconds, it can't replace the single agent if the minimum was set at 18 passing tasks.

## How to verify {#verify}

Group tightly dependent tasks separately from independent retrieval tasks. For each group, report the number of passes, tail latency, cost per successful task, and number of handoff failures. Then add a version that parallelizes only tool calls to see whether the gains come from concurrency or from dividing the work.

**Acceptance criteria:** Compare the two orchestration approaches on the same tasks, with the same acceptance criteria and total budget. Report success rate, elapsed time, and cost, with handoff errors listed separately. Add coordination steps only if they bring a clear net gain.

## Sources {#sources}

[Anthropic's multi-agent engineering experience](https://www.anthropic.com/engineering/multi-agent-research-system) (practice reference)

The engineering team's research system illustrates both the benefits of parallelizable search and the cost of coordination. The numbers in this article are a worked example and can't be extrapolated to other tasks.

## Further reading

[Q16 · Why do original requirements get lost in multi-agent handoffs?](./q16-handoff.md) · [Related chapter](/run/chapter-11.html) · [Back to the problem index](./index.md)
