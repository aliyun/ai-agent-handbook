---
description: "Distinguish connection, initialization, tool discovery, and business execution. Rebuilding a session can restore the tool catalog, but it cannot prove that the last submitted operation had no effect."
---

# Why does MCP connect but show no tools, and how do you avoid duplicate execution after reconnecting?

[Engineering Problem Library](./index.md) / Q57 · Tasks and tool calls · Simulated case

::: tip What to check first
Distinguish connection, initialization, tool discovery, and business execution. Rebuilding a session can restore the tool catalog, but it cannot prove that the last submitted operation had no effect.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C30 checklist](#c30) · [Sources](#sources)

## Symptoms

A Model Context Protocol (MCP) client can connect to the server, but the tool list is empty. The session recovery examples below use the Streamable HTTP transport from MCP 2025-11-25. In a separate trace, the client has already listed `create_ticket`, disconnects after calling it, and receives a 404 when it sends a request with the old session ID. In the first case, check capabilities and identity. In the second, also find out whether the ticket was created.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| Initialization succeeds, but no tools capability is advertised or the list is empty | Server capabilities, permission scope, or discovery behavior may differ | Check the negotiated capabilities, current identity, and pagination. Distinguish a genuinely empty catalog from failed discovery |
| A request with a session ID receives the protocol-defined 404 | The old session is no longer valid | Reinitialize as specified by the protocol, discard the old catalog, and rediscover tools |
| A write was sent but its response was lost | The external effect is unknown | Keep the original business operation ID and look up the receipt or ask a human to verify the result |

## Solution

In this transport version, if a request with `Mcp-Session-Id` receives the HTTP 404 that signals session termination, send a new `InitializeRequest` without the old session ID. Once initialization is complete, call `tools/list` again if the server supports it, fetch any subsequent pages, and revalidate tool declarations and permissions.

A misconfigured path can also produce a 404. Check the endpoint and gateway route, and cap both the total recovery time and the number of attempts. Concurrent requests can share the result of one recovery attempt, but keep identities isolated. Do not use a JSON-RPC request ID in place of the business system's deduplication key.

## Verification {#verify}

Use a stub to simulate three cases: a valid empty catalog, recovery after session expiry, and a ticket that was created but whose receipt was lost. The first should report that no tools are available, and the second should show the refreshed catalog. In the third, even after discovery recovers, look up the original ticket rather than creating another one.

**Acceptance criteria:** Verify all three cases separately. If the connection succeeds but no tools are discovered, say so explicitly. If the session expires, rebuild it and refresh the tool catalog within the recovery budget. If the outcome of a write is unknown, check the business receipt first and do not replay the write automatically.

### C30 · Checklist {#c30}

- Distinguish connection failure, discovery failure, and an empty catalog.
- Rebuild sessions according to the negotiated protocol version and enforce recovery limits.
- After rebuilding, refresh capabilities and declarations across all pages under the current identity.
- Do not automatically resend writes with unknown outcomes when the connection recovers.

## Sources {#sources}

[Google ADK #8499](https://github.com/google/adk-python/issues/8499) (incident report) · [MCP transport specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) (implementation reference)

The report concerns tool recovery after session loss. This article uses the Streamable HTTP session rules in MCP 2025-11-25. Check the rules separately for other transports or versions.

## Further reading

[Q10 · How do you avoid processing the same task message twice?](./q10-duplicate-delivery.md) · [Related chapter](/governance/chapter-15.html) · [Back to the problem index](./index.md)
