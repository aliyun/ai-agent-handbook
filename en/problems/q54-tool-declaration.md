---
description: "Save the local types, the structure exported by the framework, and the declaration received by the target interface separately. If registration fails, trace the declaration conversion first. Check the model-generated argument values at runtime."
---

# Why does a tool that runs locally fail registration with an argument format error?

[Engineering Problem Library](./index.md) / Q54 · Tasks and tool calls · Simulated case

::: tip What to check first
Save the local types, the structure exported by the framework, and the declaration received by the target interface separately. If registration fails, trace the declaration conversion first. Check the model-generated argument values at runtime.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [Sources](#sources)

## Symptoms

A local shipping-cost function takes an address object and a shipping tier. The address must include a city, the tier must be either `standard` or `express`, and the item count defaults to 1. Passing the local object directly works, but the exported reference to the city type is not sent to the registration endpoint with the declaration.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| A type error occurs before any request is sent | The framework cannot convert a nested type | Start with one string field, then add back nesting, enums, and defaults one at a time |
| The server rejects the declaration and reports a field path | The target interface accepts only a subset of schema structures | Inspect the references, required fields, and enum representation in the actual request, then convert them to the format the target expects |
| Registration succeeds, but the tool call fails | Values violate constraints or defaults were not applied | Validate arguments on the server before execution and explicitly apply allowed defaults |

## Solution

Start with a minimal declaration and add `address.city`, `tier`, and `count`, changing only one thing at a time. If the target does not support local references, inline the nested structure where it can be safely expanded, or declare a flat input and map it back to the original object. Do not drop all constraints just to get registration to succeed.

Keep the original business validator and verify that the same inputs are accepted before and after conversion. The `default` in a declaration may be informational only; use deterministic logic to decide whether an omitted item count becomes 1. Treat null, zero, and an absent key as distinct cases.

## Verification {#verify}

Register the tool, then submit a valid city and `express`. An omitted item count should normalize to 1. In separate tests, omit the city, pass an unknown tier, and pass an invalid item count. Each error should identify the affected field, and none should call the pricing stub.

**Acceptance criteria:** Within the target interface's supported features, verify registration and valid calls using a test tool with nesting, enums, defaults, and required fields. Reject invalid arguments without invoking the tool.

## Sources {#sources}

[Google ADK #8730](https://github.com/google/adk-python/issues/8730) (incident report)

The report concerns a failure when converting nested parameters and string enums to a tool declaration. Verify which keywords the target interface supports in the version you actually use.

## Further reading

[Q04 · Should the agent ask for a missing required tool argument or stop?](./q04-tool-arguments.md) · [Related chapter](/build/chapter-06.html) · [Back to the problem index](./index.md)
