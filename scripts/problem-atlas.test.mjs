import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildAtlas, resolveChecks } from '../.vitepress/theme/atlas/model.mjs'
import { terrain } from '../.vitepress/theme/atlas/terrain.mjs'
import titleLoader from '../.vitepress/theme/components/problemTitles.data.mjs'
import { answers } from '../problems/answers.mjs'

const read = (name) => JSON.parse(readFileSync(`problems/${name}.json`, 'utf8'))
const catalog = read('catalog')
const english = read('catalog-en')
const titles = titleLoader.load(Object.values(answers).map(({ slug }) => `en/problems/${slug}.md`))
const atlas = buildAtlas(catalog, english, answers, titles)

test('map covers the published catalog and its bilingual titles, citations and edges', () => {
  assert.equal(atlas.qs.length, catalog.questions.length)
  assert.equal(atlas.groups.length, catalog.topics.length)
  assert.equal(Object.keys(atlas.src).length, Object.keys(catalog.sources).length)
  for (const q of atlas.qs) {
    const source = catalog.questions.find((item) => item.id === q.i)
    assert.deepEqual(q.t, [source.title, titles[answers[q.i].slug]])
    assert.deepEqual(
      q.r,
      source.refs.map((ref) => ref.key),
    )
    assert.ok(q.r.every((key) => atlas.src[key]))
    assert.equal(atlas.groups[q.g][0], source.topic)
    for (const k of q.keys) assert.ok(atlas.mechanisms[k].ids.includes(q.i))
    if (q.auto)
      console.info(
        q.i,
        'Review suggested checks:',
        q.keys.map((k) => atlas.mechanisms[k].key).join(', ') || '(none)',
      )
  }
  for (const [i, check] of atlas.mechanisms.entries()) {
    assert.deepEqual(
      check.ids,
      atlas.qs.filter((q) => q.keys.includes(i)).map((q) => q.i),
    )
  }
  for (const [g, , , slots] of atlas.layout) {
    assert.equal(slots.length, atlas.qs.filter((q) => q.g === g).length)
    assert.equal(new Set(slots.map(String)).size, slots.length)
  }
})

test('a weekly addition updates positions, contours, references and shared checks without editing the map', () => {
  const next = structuredClone(catalog)
  const en = structuredClone(english)
  const id = 'Q10000'
  const item = {
    id,
    title: '重复扣款如何去重？',
    first: '对账并核对回执',
    test: '验证幂等键',
    terms: '',
    topic: next.topics[0].name,
    refs: [{ key: 'fixture', rel: '方法参考' }],
  }
  const sourceKey = Object.keys(next.sources)[0]
  next.sources.fixture = { ...next.sources[sourceKey], project: 'Test', url: 'https://example.org/report' }
  en.questions[id] = { first: 'Verify receipt', test: 'Compare operation ID', terms: 'idempotency' }
  next.questions.push(item)
  const rebuild = () =>
    buildAtlas(
      next,
      en,
      { ...answers, [id]: { slug: 'fixture' } },
      { ...titles, fixture: 'Duplicate charge' },
    )
  const updated = rebuild()
  const q = updated.qs.find((q) => q.i === id)
  assert.ok(q.auto)
  assert.deepEqual(
    q.keys.map((k) => updated.mechanisms[k].key),
    ['receipt', 'correlation', 'idempotency'],
  )
  assert.deepEqual(q.r, ['fixture'])
  assert.equal(updated.src.fixture[1], 'Test')
  assert.equal(updated.src.fixture[3], next.sources.fixture.label)
  assert.equal(updated.info.fixture[5], next.sources.fixture.note)
  en.sources.fixture = { label: 'Follow-up write-up' }
  const partial = rebuild()
  assert.equal(partial.src.fixture[3], 'Follow-up write-up')
  assert.equal(partial.info.fixture[7], next.sources.fixture.scope)
  assert.ok(updated.mechanisms.find((m) => m.key === 'idempotency').ids.includes(id))
  assert.deepEqual(updated.repos, atlas.repos)
  const slots = (graph) => graph.layout.find(([g]) => g === q.g)[3]
  assert.equal(slots(updated).length, slots(atlas).length + 1)
  assert.deepEqual(slots(updated).slice(0, -1), slots(atlas))
  assert.notDeepEqual(terrain(slots(updated), 0), terrain(slots(atlas), 0))
  item.atlasChecks = ['receipt']
  const corrected = rebuild()
  assert.equal(corrected.qs.find((q) => q.i === id).auto, false)
  assert.ok(!corrected.mechanisms.find((m) => m.key === 'idempotency').ids.includes(id))
  item.atlasChecks = []
  assert.deepEqual(rebuild().qs.find((q) => q.i === id).keys, [])
  item.atlasChecks = null
  assert.throws(rebuild, /atlasChecks/)
  item.atlasChecks = ['not-a-check']
  assert.throws(rebuild, /atlasChecks/)
  item.atlasChecks = ['receipt', 'receipt']
  assert.throws(rebuild, /atlasChecks/)
  next.questions.pop()
  assert.ok(!rebuild().mechanisms.some((m) => m.ids.includes(id)))
})

test('no inferred edge without a match, including under a new topic', () => {
  assert.deepEqual(resolveChecks({ id: 'Q9999', title: '无匹配项' }, {}, 'New problem'), {
    auto: true,
    keys: [],
  })
  const next = structuredClone(catalog),
    en = structuredClone(english)
  next.topics.push({ name: '新领域', icon: 'fixture' })
  en.topics['新领域'] = 'New domain'
  next.questions[0].topic = '新领域'
  const changed = buildAtlas(next, en, answers, titles)
  assert.equal(changed.originalGrid, false)
  assert.equal(changed.layout.at(-1)[3].length, 1)
  assert.equal(changed.groups.at(-1)[1], 'New domain')
})

test('the published initial study contains only repository aggregates', () => {
  assert.equal(atlas.repos.length, 10)
  assert.equal(atlas.repos.reduce((total, row) => total + row[1], 0), 5423)
  assert.equal(atlas.repos.reduce((total, row) => total + row[2], 0), 241)
  assert.equal(atlas.repos.length * 40, 400)
  assert.equal(new Set(atlas.repos.map(([repo]) => repo)).size, atlas.repos.length)
  for (const [repo, found, included] of atlas.repos) {
    assert.match(repo, /^[\w.-]+\/[\w.-]+$/)
    assert.ok(Number.isInteger(found) && found >= 40)
    assert.ok(Number.isInteger(included) && included >= 0 && included <= 40)
  }
  assert.equal('snapshot' in atlas, false)
})
