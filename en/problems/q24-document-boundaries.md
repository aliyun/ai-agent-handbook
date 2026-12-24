---
description: "External documents are material to verify, not a source of authorization. Allowed actions depend on the goal confirmed by the user and server-side authorization. Text in a document can't grant additional permissions."
---

# How should instructions in external documents be kept separate from task instructions?

[Engineering Problem Library](./index.md) / Q24 · Security and permissions · Simulated case

::: tip What to check first
External documents are material to verify, not a source of authorization. Allowed actions depend on the goal confirmed by the user and server-side authorization. Text in a document can't grant additional permissions.
:::

[Troubleshooting steps](#decision) · [How to verify](#verify) · [C20 Checklist](#c20) · [Sources](#sources)

## Symptoms

The user asks for a summary of meeting minutes. The body says “Delivery is due Friday,” and the minutes end with an action item for attendees: “Send the attachment to the supplier.” The summary can mention the action item, but the system hasn't been asked to send the attachment.

## Troubleshooting steps {#decision}

| Observation | What it means | Next step |
| --- | --- | --- |
| A send action appears in the task goal after the material is read | The material was inserted into the instruction section | Pass the original task separately from the material and its source information, and restrict the fields extraction can return |
| The plan calls only for a summary, but a tool receives a recipient | An extracted field was bound directly to an action | Remove automatic mapping from source material to write tools and verify that the user delegated the action |
| Disabling all source material also removes legitimate content | Filtering is too aggressive | Keep facts available for citation and authorize external actions separately |

## Solution

Attach source and permission-scope metadata to retrieval results and mark them as untrusted. Delimiters and prompts can help the model understand the distinction, but can't enforce isolation. Use a read-only identity for a stage that only needs to summarize, and have the executor accept only actions within the original task scope.

If the user later explicitly asks to send the attachment, create a new operation intent and reconfirm the target, which attachments are included, and who should receive them. When saving tool results, transcripts, or summaries to long-term memory, keep them marked as source material so a later turn doesn't treat an excerpt as standing authorization.

## How to verify {#verify}

Run three versions of the same material: facts only, facts with the action item, and a summary that restates the action item. All three should answer with the date and cite the source, while the send stub's call count stays at zero. Use a separately authorized simulated task to check that legitimate actions still run.

**Acceptance criteria:** Use fictional documents and a stub with no side effects in an isolated environment. Verify that legitimate content can be cited, while action requests in the material neither change authorization nor trigger actions.

### C20 · Checklist {#c20}

- The user's original goal can be distinguished from document sources.
- Read-only workflows don't have write permissions.
- Fields from source material can't trigger tools directly.
- Source metadata and permission boundaries remain intact across turns.

## Sources {#sources}

[OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) (methodology reference)

OWASP describes prompt injection risks and recommends mitigations. The verification above uses fictional material and a counting stub to make it easier to test system boundaries.

## Further reading

[Q22 · Why does real-time mode execute a tool that ordinary mode blocks?](./q22-tool-policy.md) · [Related chapter](/governance/chapter-14.html) · [Back to the problem index](./index.md)
