---
description: "Use the same authorized attachment to compare direct user uploads with tool results. Neither a UI preview nor the model's ability to receive user-uploaded images proves that the model can receive attachments in tool messages."
---

# Why can't the model see an image or PDF returned by a tool?

[Engineering Problem Library](./index.md) / Q58 · Streaming and multimodal input · Simulated case

::: tip What to check first
Use the same authorized attachment to compare direct user uploads with tool results. Neither a UI preview nor the model's ability to receive user-uploaded images proves that the model can receive attachments in tool messages.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [Sources](#sources)

## Symptoms

Create a test image with a random number that appears only in the image, not in the filename or tool description. The model can identify the number when the user uploads the image directly, but only repeats the filename when the image arrives through the tool. Start by comparing the media blocks in the final requests.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| The tool result has an attachment, but only a string remains after adaptation | Serialization treats structured media as plain text | Use a content type supported by the target interface and preserve the media block structure |
| The structure is correct, but the resource cannot be fetched | The reference has expired, its scope does not match, or its format is restricted | Check the file handle, expiration, size, and MIME type in an authorized test environment |
| The image is readable, but the PDF is not | Supported formats, message roles, or page limits differ | Route attachments according to the capabilities actually supported, and report clearly when a file cannot be read |

## Solution

Check block types, order, media types, and sanitized references in the tool output, the canonical message, and the final request. Do not log the full Base64 payload. If the model accepts media only in certain message roles, use an input method explicitly supported by the interface and preserve the link between the source material and the tool receipt.

If conversion is allowed, render selected PDF pages as images or extract their text in a controlled environment. Keep the page numbers and conversion method. Report missing pages or parsing failures when recognition fails. Do not claim to have read the entire file if only the cover was readable.

## Verification {#verify}

Compare the two paths using an image and a two-page PDF, with a separate number on the second page. Then let the file handle expire and check the error message and logs. Even if the model guesses a number correctly, verify that the corresponding attachment was actually present in the request.

**Acceptance criteria:** Send the same approved test attachment through user input and through a tool result. Where supported, the model request must contain the correct media structure. Where unsupported, return a clear status rather than claiming the attachment was read.

## Sources {#sources}

[Microsoft Agent Framework #10772](https://github.com/microsoft/agent-framework/issues/10772) (incident report) · [LangChain #42170](https://github.com/langchain-ai/langchain/issues/42170) (incident report)

The reports concern attachments being omitted and media blocks being converted to text, respectively. Verify what the specific message path supports in the version you use.

## Further reading

[Q28 · The tool returned the right content, but what did the model actually receive?](./q28-model-input.md) · [Back to the problem index](./index.md)
