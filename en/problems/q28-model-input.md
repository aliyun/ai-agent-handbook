---
description: "Compare the tool output, framework message, model request, and answer in order. The last point where all identifiers are intact tells you where to look next."
---

# The tool returned the right data. What did the model actually receive?

[Engineering Problem Library](./index.md) / Q28 · Observability and diagnostics · Simulated case

::: tip What to check first
Compare the tool output, framework message, model request, and answer in order. The last point where all identifiers are intact tells you where to look next.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [Sources](#sources)

## Symptoms

An inventory stub returns “Warehouse W3, batch L7, available quantity 0.” The tool card in the interface shows all three fields, but the model asks to check inventory again. The request builder turns out to keep only truthy values, dropping quantity 0 along with empty strings.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| The tool result contains 0, but the standard message has only two keys | A check for empty values drops a valid value | Distinguish missing fields from null, 0, and false, and convert by type |
| The standard message is complete, but the final request is missing the batch | Trimming or an adapter allowlist dropped the field | Compare fields and serialized structure before and after applying the budget. Don't truncate required fields |
| All three values are in the outbound request, but the answer cites an old batch | A stale result was mixed in, or the model used the data incorrectly | Check the call ID, role, batch version, and references in the answer |

## Solution

Have a local test transport receive the serialized request. Parse it and assert field paths, types, and the call ID. Regular callbacks may run before provider-specific adaptation. An outbound client record only proves what was sent. If the provider does additional processing on the server, get separate evidence for that.

Define what happens when required fields are missing. If quantity is absent, report “Inventory unknown.” If it is explicitly zero, say “Temporarily out of stock.” In production, retain only permitted structural summaries and version identifiers, rather than storing the full tool output.

## How to verify {#verify}

Use three fixed inputs: 0, a positive number, and a missing key. Then remove the batch field from one of the messages inside the adapter. The report should identify the first discrepancy and distinguish out of stock, unknown quantity, and an incorrect reference.

**Acceptance criteria:** Use stub results with known identifiers to check the original values, the actual request, and the answer's references. When a field is deliberately removed during transformation, identify where it was first lost rather than incorrectly reporting a tool failure.

## Sources {#sources}

[Microsoft Agent Framework #10772](https://github.com/microsoft/agent-framework/issues/10772) (bug report)

The report concerns images and PDFs lost during tool-result adaptation. This example uses text identifiers to diagnose transformation problems more generally. See Q58 for multimodal results specifically.

## Further reading

[Q58 · The tool returned an image or PDF. Why can't the model see it?](./q58-tool-media.md) · [Related chapter](/governance/chapter-13.html) · [Back to the problem index](./index.md)
