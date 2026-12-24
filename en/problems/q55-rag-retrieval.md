---
description: When an indexed document cannot be found or retrieval returns the wrong passage, check the index, vector-to-chunk pairing, raw retrieval, and thresholding in order. Use old and new documents, unrelated queries, and access-control comparisons as regression checks.
---

<script setup>
import Q55RetrievalLab from '../../.vitepress/theme/components/Q55RetrievalLab.vue'
</script>

# Why does retrieval miss a document marked as available or return the wrong passage?

[Engineering Problem Library](./index.md) / Knowledge bases and retrieval / Q55

Full answer · RAG / RETRIEVAL · [8 sources](#sources) · Sources checked on 2026-12-23 (see the notes on each source for scope)

::: tip Start with the passages returned by retrieval
Pick a sentence that appears only in the old document and query the index directly using the same identity and index version. Check the IDs and original text of the returned chunks before looking at the agent's answer. An “available” document is not necessarily retrievable in the current query environment, and a fluent answer does not prove that retrieval returned anything.
:::

[Sources](#sources) · [Troubleshooting lab](#lab) · [Troubleshooting steps](#decision) · [R17 regression test](#r17) · [C12 checklist](#c12)

## Symptoms

A repair team sees that its old manual is still marked as available and its newly uploaded parts guide is searchable. But when the team asks about the repair drop-off point, the answer sometimes has no citation and sometimes cites the maintenance schedule instead. Look for **the first piece of retrieval evidence that doesn't match expectations** rather than changing the prompt first.

### Where the problem comes from {#sources}

Three public reports describe different symptoms of missing or incorrect search results. These are the reporters' observations in specific environments. They do not imply endorsement by the projects or establish that the current versions are still affected.

- **J04 · Incident report · [Dify #48697](https://github.com/langgenius/dify/issues/48697)**: The reporter switched a knowledge pipeline from economy mode to high-quality mode in self-hosted 1.21.0 and republished it. Existing documents still showed `Available`, but the reporter said no vectors were created for them. The retrieval test in their pgvector environment returned HTTP 400, and the logs indicated that the vector table did not exist. The classic knowledge base used as a control worked normally. What was missing was the searchable index entry, not the original chunk text.
- **G28 · Incident report · [AgentScope #4233](https://github.com/agentscope-ai/agentscope/issues/4233)**: The reporter used the Ollama SDK and offline responses to simulate a failure in 2.0.13dev. One batch was one item short and a later batch returned one extra, so the total stayed the same. The write records showed some chunks receiving another chunk's vector. This illustrates why each batch needs validation. The lab below uses a different mismatch that is easier to see: responses with IDs arrive out of order but are still paired by position.
- **ra · Incident report · [RAGFlow #24061](https://github.com/infiniflow/ragflow/issues/24061)**: In self-hosted v1.1.0, the reporter observed that the same retrieval request returned results without `rerank_id` but returned zero chunks with it, and the logs showed no reranking activity. This does not establish that raw retrieval completed with the parameter set, let alone that a threshold excluded the candidates. The lab simulates only the independently verifiable case where raw retrieval is correct and no candidates remain after thresholding.

The Chinese-language community has similar troubleshooting needs. A Model Studio (Bailian) user on the Alibaba Cloud Developer Community asked to see the input keywords for each retrieval round and the passages and sources returned to the model. The question is a troubleshooting lead, not a defect report.

::: details Show the other 5 sources and what they support

- **df · User question · [Dify community discussion #1598 (Chinese-language link)](https://forum.dify.ai/t/knowledge-retrieval-returns-empty-results-or-hangs-in-retrieval-test-even-when-document-status-is-available/1598?tl=zh_CN)**: The original post could not be accessed during this review. The directory summary describes a retrieval test for an available document that returns no results or hangs. Treat it only as an unverified lead: do not infer a cause or conflate it with J04.
- **a1 · Related case · [Alibaba Cloud Developer Community #677697](https://developer.aliyun.com/ask/677697)**: The original question explicitly asks whether users can see the keywords for each retrieval, the returned chunk text, and its source.
- **bai · Implementation reference · [Model Studio (Bailian): Improve retrieval and question-answering quality](https://help.aliyun.com/zh/model-studio/rag-optimization)**: The official guide recommends using the original question to compare the source text, retrieved chunks, and answer, and distinguishing indexing, retrieval, and generation. It also warns that a threshold set too high may exclude relevant chunks. This article does not treat the guide's settings as universal defaults.
- **a5 · Related case · [Alibaba Cloud Developer Community #689823](https://developer.aliyun.com/ask/689823)**: The title describes a document stuck in “Parsing” after upload, unlike the “Available” state discussed here. The title alone does not establish the cause.
- **ha · Related case · [Haystack #2834](https://github.com/deepset-ai/haystack/issues/2834)**: An older report describes a mismatch between the SQL document count (4) and the FAISS vector count (7) when reloading a FAISS document store after an update. That is not the same-count mismatch covered here.

:::

## Minimal reproduction

In the fictional old repair manual `A@3`, chunk `A-03` says, “The repair drop-off point for the Qinglan series is Songqiao Station.” Chunk `A-04` in the same manual covers the maintenance schedule. Chunk `B-01` of the new parts guide `B@1` covers the pickup point. Choose a scenario and find the first card that shows a problem before fixing it. Then apply the fix and compare the results for the same query and the control queries.

### Reproduce the problem with an old document {#lab}

<Q55RetrievalLab />

The lab uses fixed labels and scores in place of vectors and reranking. It does not call models, APIs, vector databases, or any of the projects above. It verifies the troubleshooting logic rather than reproducing any product version. Access checks use fictional tenants and roles; the demo data in the browser does not enforce a real access boundary.

## Root cause analysis

| First sign of a problem | What the same query shows | What to fix first |
| --- | --- | --- |
| The old chunk was not indexed | The parse records contain `A-03`, but the target index does not; raw retrieval is empty | Add the missing entry for the old chunk to the target index |
| A vector is paired with the wrong chunk | The index count is correct, but the vector for the repair passage is attached to `A-04`, so retrieval returns the wrong text | Validate each batch, pair by stable ID, and rebuild the affected batches |
| The retrieval configuration excludes a candidate | Raw retrieval returns `A-03` (0.80), but the repair query threshold of 0.90 excludes it | Check the effective settings, change only the repair query threshold, and keep the control cases |

If the expected text is missing even from the source parse records, the failure is earlier than the first row in the table. Fix file parsing or chunk boundaries before adding vectors.

## Common pitfalls

- **Treating publication status as retrieval evidence.** Publication status does not tell you the environment or index version the query was routed to, or what this particular query retrieved. Check which index the request actually read, not just the target version shown in the console.
- **Checking only the total vector count or turning off access filtering to get results.** Matching totals do not prove that individual pairs are correct. Collect raw retrieval evidence from the candidates visible to the current identity. An empty result is expected when the identity lacks access.
- **Lowering the threshold as soon as results are empty.** Compare candidates before and after filtering. If the raw candidate set is empty and no reranking request was made, check routing and effective settings first. If the right evidence was retrieved but the answer is still wrong, compare the chunks actually sent to the model with the citations rather than continuing to adjust the threshold.

## Solution {#decision}

1. **Verify what was published and which index the request actually read.** Keep the query, environment, identity, knowledge base, and index version fixed. Use the document ID and version to find the parse job, actual chunk text, and target index entry. If the passage was parsed but not indexed, backfill only the missing entries. Do not rebuild the entire knowledge base to mask the scope of the indexing gap.
2. **Verify chunk-to-vector pairing batch by batch.** Pin the embedding model version and compare counts and identifiers between each batch's inputs and outputs. If the service returns stable IDs or explicit response indices, use them to restore the mapping and reject missing, duplicate, or out-of-range items. If the service guarantees only positional order, check that contract and the counts for each batch, then recompute individual sampled embeddings and check them against the source text. Do not compare only the combined total.
3. **Record the candidates at each stage of the query.** Keep tenant and access-control conditions in force. Compare raw retrieval after authorization, reranker inputs and outputs, threshold filtering, and final candidates. Record the effective threshold, scores, and reasons for filtering. Change one setting at a time, and only in cases where the correct passage was present and then disappeared at a later stage.
4. **Check model input and citations last.** If the retrieval evidence is correct, check context assembly, truncation, and citation mapping. For chunks that never reach the model, see [Q28: Tool results and model input](/problems/?q=Q28). For citations that point to another passage, see [Q38: Mismatched citations](/problems/?q=Q38).

### Minimum evidence to keep for one retrieval request

```text
trace_id          R-081
publication       Available
environment       lab-local
index_version     v2
document_version  A@3
expected_chunk    A-03
raw_after_acl     [A-03:0.80]
threshold         0.90
after_threshold   []
sent_to_model     []
model_output      Not called
```

In this trace, the correct passage first disappears during threshold filtering. Production records can also be correlated with the identity or authorization policy version, the retrieval configuration version, and the retrieval batch. Keep only sanitized identifiers needed for troubleshooting, and do not include restricted source text in ordinary logs. Use retrieval and access-control comparisons, not model-generated answers, to decide whether to switch traffic to the new index.

## Example code

If the embedding API returns stable chunk IDs, validate the count and one-to-one mapping for each batch before assembling the results by input ID. The browser lab and R17 share this dependency-free module. The IDs in the example are simulated inputs; not every embedding API returns IDs.

<<< @/problems/examples/q55-retrieval.mjs#binding{js}

## Verification

### R17 · Regression test {#r17}

Run this from the repository root with Node.js 22 or newer.

```bash
node --test problems/examples/q55-r17.test.mjs
```

[View the full test source](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q55-r17.test.mjs) · [View the simulation module](https://github.com/aliyun/ai-agent-handbook/blob/main/problems/examples/q55-retrieval.mjs)

Expect **9 tests to pass**. For each fault, first confirm its distinct failure evidence. Then assert that the stage check and the check for the correct passage from the specified version both fail before the fix and pass after the targeted fix. The new document must remain retrievable, the system must abstain on unrelated queries, and access checks for the same role in a different tenant and the wrong role in the same tenant must pass before and after the fix. The tests also cover out-of-order pairing, malformed batches, and cases where two faults coexist: fixing one must not also clear the other.

### C12 · Checklist for retrieval fixes {#c12}

Before rollout, use the same queries and access-control comparisons to verify the shadow index or candidate configuration. Keep the previous index and configuration for rollback. The checkboxes below are for manual verification only and do not change the lab results.

<Q55RetrievalLab checklist />

## Further reading

- [Q56: Extra or missing results after switching retrieval backends](/problems/?q=Q56)
- [Q34: Correct batch totals, but results paired with the wrong inputs](/problems/?q=Q34)
- [Q13: Retrieved memory is missing from the answer](/problems/?q=Q13)

[← Back to the Engineering Problem Library](./index.md)
