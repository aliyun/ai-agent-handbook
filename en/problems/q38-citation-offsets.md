---
description: "Follow the displayed citation back to the original location and revision, then check whether the cited text supports the specific conditions in the answer. The citation is correct only if both checks pass."
---

# The answer looks right. Why does the citation point to a different passage?

[Engineering Problem Library](./index.md) / Q38 · Knowledge bases and retrieval · Simulated case

::: tip What to check first
Follow the displayed citation back to the original location and revision, then check whether the cited text supports the specific conditions in the answer. The citation is correct only if both checks pass.
:::

[Troubleshooting steps](#decision) · [Verification](#verify) · [R27 Regression test](#r27) · [Sources](#sources)

## Symptoms

Test document A contains `普通件三日` (“standard delivery in three days”), and document B contains `加急件次日` (“expedited delivery the next day”). Join the two passages with a single newline. In Unicode code points, B's local range is [0,5), which becomes [6,11) in the joined text. If the offset still starts at 0, “expedited delivery the next day” will cite the standard delivery passage.

## Troubleshooting steps {#decision}

| Observation | How to interpret it | Next step |
| --- | --- | --- |
| Citations work for a single passage but are consistently off by one passage after joining | The prefix or separator length was omitted | Record the local-to-global mapping for each passage and verify that slicing it back out returns the original text |
| Offsets drift only near emoji or newlines | Bytes, code points, and UTF-16 code units are being mixed | Agree on one unit and use half-open ranges; convert at the boundaries between representations |
| The location is correct, but the cited text does not support the conclusion | The revision is wrong or a condition is missing | Check the revision in force and nearby qualifiers. Remove the claim if the evidence is insufficient |

## Solution

Keep the document ID, revision number, original text range, and passage ID. When joining passages, store the start of each one. When displaying a citation, retrieve the source by revision number. If text is removed, edited, normalized, or reordered, keep a segment-by-segment mapping; adding a single fixed offset is not enough.

If the source text or access rights change, revalidate the evidence and the permission to display it. Show invalid citations as unavailable rather than silently jumping to the same position in the latest revision. Track citation accuracy separately from answer accuracy.

## Verification {#verify}

Swap A and B, add an emoji to A, and replace the newline with a two-character separator. Each time, following the final link should retrieve B's original sentence. Then deliberately attach A to the answer. The check that the citation supports the answer must fail.

**Acceptance criteria:** Verify with two authorized test documents that have similar content but different conclusions. A citation must point to the revision and original passage that support the conclusion. A citation to unrelated text must not pass.

### R27 · Citation remapping covers emoji, newlines, and passage order {#r27}

R27 verifies only offset conversion and text location. Integration acceptance should add two counterexamples: “the location is correct, but the content does not support the conclusion” and “the revision is outdated or access has been revoked.”

<<< @/problems/examples/q38-r27.test.mjs#example{js}

Run the [full test](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q38-r27.test.mjs) from the repository root.

```sh
node --test problems/examples/q38-r27.test.mjs
```

## Sources {#sources}

[Microsoft Agent Framework #10769](https://github.com/microsoft/agent-framework/issues/10769) (bug report)

According to the report summary, a citation may point to the wrong passage after passages are joined. This article tests location accuracy and evidence sufficiency separately.

## Further reading

[Q55 · Why is an indexed document missing from search results or returning the wrong passage?](./q55-rag-retrieval.md) · [Related chapter](/governance/chapter-16.html) · [Back to the problem index](./index.md)
