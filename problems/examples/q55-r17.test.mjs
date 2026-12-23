import assert from 'node:assert/strict'
import test from 'node:test'
import { bindBatch, faults, simulateRetrieval } from './q55-retrieval.mjs'

const matches = hits => hits.map(hit => hit.id)
const pairFor = (run, id) => run.indexedPairs.find(pair => pair.id === id)?.vectorFor
const original = [{ id: 'A-03', source: '维修手册 A', version: 3, text: '青岚系列的返修点是松桥站。', score: 0.8 }]

const cases = {
  missing: {
    diagnose(run) {
      assert.ok(run.parsedIds.includes('A-03'))
      assert.equal(pairFor(run, 'A-03'), undefined)
      assert.deepEqual(run.raw, [])
    },
    guards: [run => assert.deepEqual(
      run.parsedIds.filter(id => pairFor(run, id) === undefined), [], 'no parsed slices are missing from the index',
    )],
  },
  pairing: {
    diagnose(run) {
      assert.equal(run.indexedPairs.length, run.parsedIds.length)
      assert.equal(pairFor(run, 'A-04'), 'A-03')
      assert.deepEqual(run.raw, [{ ...original[0], id: 'A-04', text: '青岚系列每周一维护。' }])
    },
    guards: [
      run => assert.deepEqual(run.indexedPairs.filter(({ id, vectorFor }) => id !== vectorFor), []),
      run => assert.ok(!matches(run.raw).includes('A-04'), 'the decoy is absent from raw recall'),
    ],
  },
  threshold: {
    diagnose(run) {
      assert.deepEqual(run.raw, original)
      assert.equal(run.threshold, 0.9)
      assert.deepEqual(run.excludedIds, ['A-03'])
    },
    guards: [run => assert.ok(!run.excludedIds.includes('A-03'), 'the threshold must not drop the correct hit')],
  },
}

for (const [name, { diagnose, guards }] of Object.entries(cases)) {
  test(`${name}: stage guard and exact source evidence fail before and pass after the fix`, () => {
    const before = simulateRetrieval(faults[name])
    const after = simulateRetrieval() // The fixture above injects only this one fault.
    const checkEvidence = run => assert.deepEqual(run.evidence, original)
    diagnose(before)
    for (const check of [...guards, checkEvidence]) {
      assert.throws(() => check(before), { name: 'AssertionError' })
      check(after)
    }
    assert.equal(after.disposition, 'evidence-ready')
    for (const key of ['publication', 'environment', 'indexVersion']) assert.equal(before[key], after[key])
  })

  test(`${name}: new document, abstention and identity controls are unchanged`, () => {
    for (const flags of [faults[name], {}]) {
      const run = (query, identity) => simulateRetrieval(flags, { query, identity })
      const pickup = [{ id: 'B-01', source: '配件指南 B', version: 1, text: '青岚系列的配件自提点是青溪店。', score: 0.8 }]
      assert.deepEqual(run('pickup', 'reader').raw, pickup)
      assert.deepEqual(run('pickup', 'reader').evidence, pickup)
      const unrelated = run('flight', 'reader')
      assert.deepEqual(matches(unrelated.raw), ['B-01'])
      assert.deepEqual(unrelated.evidence, [])
      assert.equal(unrelated.disposition, 'abstain')
      const allowed = run('internal', 'maintainer')
      assert.deepEqual(matches(allowed.raw), ['R-01'])
      assert.deepEqual(matches(allowed.evidence), ['R-01'])
      for (const identity of ['reader', 'otherTenant', 'unknown']) {
        const denied = run('internal', identity)
        assert.ok(!denied.parsedIds.includes('R-01'))
        assert.equal(pairFor(denied, 'R-01'), undefined)
        assert.deepEqual(denied.raw, [])
        assert.deepEqual(denied.evidence, [])
        assert.equal(denied.disposition, 'abstain')
      }
      assert.deepEqual(run('repair', 'otherTenant').raw, [])
      assert.deepEqual(run('repair', 'otherTenant').evidence, [])
    }
  })
}

test('batch binding uses stable IDs in a reordered response', () => {
  const batch = [{ id: 'A-03' }, { id: 'A-04' }]
  const vectors = [{ chunkId: 'A-04', tag: 'maintenance' }, { chunkId: 'A-03', tag: 'repair' }]
  assert.deepEqual(bindBatch(batch, vectors).map(({ chunk, vector }) => [chunk.id, vector.tag]), [
    ['A-03', 'repair'], ['A-04', 'maintenance'],
  ])
})

test('batch binding rejects short, long, duplicate-ID and unknown-ID responses before writing', () => {
  const a = { chunkId: 'A-03' }
  const b = { chunkId: 'A-04' }
  const extra = { chunkId: 'Z-01' }
  const batch = [{ id: a.chunkId }, { id: b.chunkId }]
  for (const vectors of [[a], [a, b, extra]]) assert.throws(() => bindBatch(batch, vectors), /batch size/)
  for (const vectors of [[a, a], [a, extra]]) assert.throws(() => bindBatch(batch, vectors), /embedding ID/)
})

test('repairing one stage does not clear a fault at another stage', () => {
  const both = { ...faults.pairing, ...faults.threshold }
  const onlyBindingFixed = simulateRetrieval({ ...both, bindByPosition: false })
  assert.deepEqual(onlyBindingFixed.raw, original)
  assert.deepEqual(onlyBindingFixed.excludedIds, ['A-03'])
  const onlyThresholdFixed = simulateRetrieval({ ...both, raiseRepairThreshold: false })
  assert.deepEqual(matches(onlyThresholdFixed.evidence), ['A-04'])
})
