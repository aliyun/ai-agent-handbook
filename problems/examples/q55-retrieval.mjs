// Synthetic fixtures only. Tags and scores stand in for vectors and reranker output.
const chunks = [
  { id: 'A-03', source: '维修手册 A', version: 3, text: '青岚系列的返修点是松桥站。', tag: 'repair', tenant: 'qinglan' },
  { id: 'A-04', source: '维修手册 A', version: 3, text: '青岚系列每周一维护。', tag: 'maintenance', tenant: 'qinglan' },
  { id: 'B-01', source: '配件指南 B', version: 1, text: '青岚系列的配件自提点是青溪店。', tag: 'pickup', tenant: 'qinglan' },
  { id: 'R-01', source: '内部维修手册 R', version: 2, text: '青岚系列内部工单送白石台。', tag: 'internal', tenant: 'qinglan', role: 'maintenance' },
]

const identities = new Map([
  ['reader', { tenant: 'qinglan', role: 'reader' }],
  ['maintainer', { tenant: 'qinglan', role: 'maintenance' }],
  ['otherTenant', { tenant: 'other', role: 'maintenance' }],
])

export const faults = {
  missing: { omitOldSlice: true },
  pairing: { bindByPosition: true },
  threshold: { raiseRepairThreshold: true },
}

// #region binding
export function bindBatch(batch, vectors) {
  const expected = new Set(batch.map(chunk => chunk.id))
  if (expected.size !== batch.length || vectors.length !== batch.length) {
    throw new Error('Invalid embedding batch size or duplicate input ID')
  }
  const byId = new Map()
  for (const vector of vectors) {
    if (!expected.has(vector.chunkId) || byId.has(vector.chunkId)) {
      throw new Error('Unknown or duplicate embedding ID')
    }
    byId.set(vector.chunkId, vector)
  }
  return batch.map(chunk => ({ chunk, vector: byId.get(chunk.id) }))
}
// #endregion binding

export function simulateRetrieval(
  { omitOldSlice = false, bindByPosition = false, raiseRepairThreshold = false } = {},
  { query = 'repair', identity = 'reader' } = {},
) {
  const user = identities.get(identity)
  const allowed = ({ tenant, role }) => user !== undefined && user.tenant === tenant && (!role || user.role === role)
  const old = chunks.filter(chunk => chunk.source === '维修手册 A' && !(omitOldSlice && chunk.id === 'A-03'))
  const rest = chunks.filter(chunk => chunk.source !== '维修手册 A')
  const vectorFor = ({ id, tag }) => ({ chunkId: id, tag })
  const oldVectors = old.map(vectorFor).reverse() // Provider response carries IDs, not a position guarantee.
  const index = [
    ...(bindByPosition
      ? old.map((chunk, i) => ({ chunk, vector: oldVectors[i] }))
      : bindBatch(old, oldVectors)),
    ...bindBatch(rest, rest.map(vectorFor)),
  ].filter(({ chunk }) => allowed(chunk)) // Filter before recall and before exposing any IDs or text.

  const threshold = raiseRepairThreshold && query === 'repair' ? 0.9 : 0.6
  const raw = index.flatMap(({ chunk, vector }) => {
    const score = query === vector.tag ? 0.8 : query === 'flight' && vector.tag === 'pickup' ? 0.2 : null
    return score === null ? [] : [{ id: chunk.id, source: chunk.source, version: chunk.version, text: chunk.text, score }]
  })
  const evidence = raw.filter(hit => hit.score >= threshold)
  return {
    publication: 'Available',
    environment: 'lab-local',
    indexVersion: 'v2',
    parsedIds: chunks.filter(allowed).map(chunk => chunk.id),
    indexedPairs: index.map(({ chunk, vector }) => ({ id: chunk.id, vectorFor: vector.chunkId })),
    threshold,
    raw,
    excludedIds: raw.filter(hit => hit.score < threshold).map(hit => hit.id),
    evidence,
    disposition: evidence.length ? 'evidence-ready' : 'abstain',
  }
}
