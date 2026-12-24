---
description: "Start with the troubleshooting questions you need to answer and identify the minimum fields required. Limit collection before data leaves the application, then check every path that writes it out."
---

# How do you keep troubleshooting evidence without logging raw sensitive content?

[Engineering Problem Library](./index.md) / Q30 · Security and permissions · Simulated case

::: tip What to check first
Start with the troubleshooting questions you need to answer and identify the minimum fields required. Limit collection before data leaves the application, then check every path that writes it out.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C22 Checklist](#c22) · [Sources](#sources)

## Symptoms

A ticket sync times out on the first attempt and succeeds on the second. To troubleshoot, you only need to know whether the two attempts belong to the same task, where the failure occurred, and whether a duplicate ticket was created. A random task ID, an attempt ID, the stage, the status code category, and the elapsed time answer the first two questions. For the last one, correlate the attempts with the results of a controlled check in the business system.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| The main logs are clean, but the error reporting platform shows raw content | The exception object carries the original request | Map exceptions to a fixed set of error categories and limit the extra fields they carry |
| Trace attributes are clean, but exported files still contain raw content | Events, attachments, or alternate export paths were missed | Check preprocessing before sampling, buffer queues, debug output, and each receiver |
| Retries can no longer be correlated after redaction | A new task ID is generated for each attempt | Keep a stable, randomly generated task ID and assign each attempt its own ID |

## Solution

Allowlist both field names and permitted values. Do not collect error messages, tool arguments, URL query strings, or request headers by default. A plain hash of a phone number does not make it anonymous. If reverse lookup is necessary, use a controlled mapping with restricted access and retention.

Send a completely fictitious marker, CANARY-72, through every output path. Cover success, exceptions, retries after a timeout, and collection failures. Check both the local buffer before export and the final receiver for the original value and common encodings of it. If scrubbing a critical field fails, drop the unsafe payload.

## Verification {#verify}

Use the task ID to reconstruct the sequence: “The first attempt timed out at 800 ms; the second succeeded at 120 ms.” Confirm that the two attempts are distinguishable, that the deduplication outcome can be verified, and that no output path carries the test marker.

**Acceptance criteria:** Trigger normal execution, exceptions, and retries with a fictitious marker. Correlation IDs should link the events, while raw content and identifiers that directly reveal a person's identity must not appear in logs, telemetry, or exports.

### C22 · Checklist {#c22}

- Both field names and permitted values are allowlisted.
- Exception and automatic collection paths go through the same checks.
- Task and attempt IDs do not carry a user's identity.
- Buffering, exports, retention periods, and access scope have been verified.

## Sources {#sources}

[Data masking](https://langfuse.com/docs/observability/features/masking) (method reference) · [OpenTelemetry](https://opentelemetry.io/docs/security/handling-sensitive-data/) (method reference)

The two references cover masking configuration in an observability system and handling sensitive data in telemetry, respectively. Verify application logs, exception reporting, and exports separately.

## Further reading

[Q26 · How do you reconstruct a complete trace for a request that spans multiple agents?](./q26-trace.md) · [Related chapter](/governance/chapter-13.html) · [Back to the problem index](./index.md)
