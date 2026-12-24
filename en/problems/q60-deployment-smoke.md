---
description: "Find the last stage that succeeded. Check the clean build, process startup, service readiness, and the first read-only business request separately. A listening port alone does not mean the deployment succeeded."
---

# Why does an app that runs locally fail to start or handle its first request after deployment or an upgrade?

[Engineering Problem Library](./index.md) / Q60 · Deployment and release · Simulated case

::: tip What to check first
Find the last stage that succeeded. Check the clean build, process startup, service readiness, and the first read-only business request separately. A listening port alone does not mean the deployment succeeded.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [C31 checklist](#c31) · [Sources](#sources)

## Symptoms

The development machine already has the dependencies installed. The project checks in `bun.lock`, but the image build script uses npm to install dependencies, so the build differs from the local one. After the image is fixed, the liveness check passes, but the first model request fails because the service identity is not configured. These are two separate failures.

## Troubleshooting steps {#decision}

| What you observe | What it means | Next step |
| --- | --- | --- |
| A clean install fails or a module is missing at startup | The package manager, lockfile, or runtime dependencies do not match | Pin the runtime and installer versions, rebuild from an empty directory, and inspect the final image |
| The service starts but is not ready | Configuration, resource files, or external dependencies are not ready | Check for required configuration, verify resource paths, and check dependency status |
| A read-only request reaches the service but is rejected | The runtime identity, region, or resource scope does not match | Use a test identity in the deployment environment to verify the target and permissions. Distinguish authentication from authorization errors |

## Solution

Compare the commit ID, image digest, runtime architecture, working directory, and actual installation logs. For multi-stage builds, inspect the final runtime layer, not just the build layer. Report whether configuration keys are present and what category of error occurred. Do not print secrets, request headers, or full environment variable dumps.

Separate lightweight liveness checks from the end-to-end smoke test that runs before release. In an isolated environment, run the smoke test with a least-privilege test identity and a fixed read-only request. Cover first-time initialization, model adaptation, tool registration, and the expected response. Set a timeout and a cost limit. Do not call a paid model on every liveness probe.

## Verification {#verify}

In separate runs, remove a test runtime dependency, supply invalid configuration, and have the test service reject the identity. The three runs should stop at different stages, and none should accept production traffic. After fixing the issues, restart with the same image and verify that the first read-only request succeeds.

**Acceptance criteria:** Use a test identity to verify startup and the first read-only request. Cover a missing dependency, mismatched configuration, and an authentication or authorization failure. Each layer should identify the reason without logging secrets. Do not admit traffic just because the process started.

### C31 · Checklist {#c31}

- The build record identifies the runtime, lockfile, and installer used.
- The final image starts successfully in a clean environment.
- The readiness check and the read-only smoke request each pass.
- Error logs contain no credentials, and the criteria for pausing and rolling back are explicit.

## Sources {#sources}

[LangGraph #10281](https://github.com/langchain-ai/langgraph/issues/10281) (incident report)

The report concerns an image build that did not choose the package manager based on the project's lockfile. Runtime identity and the first request are additional deployment checks introduced here.

## Further reading

[Q54 · Why does a tool that runs locally fail registration with an argument format error?](./q54-tool-declaration.md) · [Back to the problem index](./index.md)
