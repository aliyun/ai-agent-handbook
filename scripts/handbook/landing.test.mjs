import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceCatalog, prepare } from '../../.vitepress/theme/landing/catalog.mjs'
import loader from '../../.vitepress/theme/landing/home.data.mjs'
import { createLanding } from '../../.vitepress/theme/landing/landing.mjs'
import { makeGeometry } from '../../.vitepress/theme/landing/geometry.mjs'

const book = { chapterCount: 37, caseCount: 25 }
const input = sourceCatalog(), current = loader.load()
const make = (data, lang) => createLanding(data, book, '/test-subpath/', lang)

function sample() {
  const value = structuredClone(input)
  const numbers = [...Object.keys(value.answers), ...value.catalog.questions.flatMap(q => (q.alias || []).map(a => a.id))]
  const id = 'Q' + (1 + Math.max(...numbers.map(s => Number(s.slice(1)))))
  const slug = id.toLowerCase() + '-test-timeout'
  const key = 'TEST_NEW_SOURCE'
  value.catalog.sources[key] = { ...Object.values(value.catalog.sources)[0], label: '回执测试', project: 'ExampleVerify', url: 'https://example.org/simulation' }
  value.english.sources[key] = { label: 'Receipt example', project: 'ExampleVerify', note: 'Simulated example only' }
  const question = { id, title: '海盐测试退款：重试前怎么查单？', first: '核对回执。', test: '幂等去重。', topic: value.catalog.questions[0].topic, terms: '海盐退款', alias: [], refs: [{ key, rel: '相邻案例' }] }
  value.catalog.questions.push(question)
  value.english.questions[id] = { first: 'Check the receipt.', test: 'Check idempotency.', terms: 'seasaltverify', alias: [] }
  value.titles[slug] = 'Seasaltverify | refund <example> & retry?'
  value.answers[id] = { slug }
  return { value, question, id, slug }
}

test('homepage supports real data, aliases, bilingual searches and non-root paths', () => {
  assert.equal(current.qs.length, input.catalog.questions.length)
  for (const lang of [0, 1]) {
    const app = make(current, lang)
    const html = app.html()
    const locale = '/test-subpath/' + (lang ? 'en/' : '')
    assert.equal(html.match(/<h1\b/g)?.length, 1)
    assert.ok(html.includes(`href="${locale}problems/"`))
    assert.ok(html.includes('<b>37</b>'))
    assert.ok(html.includes('<b>' + current.totals.questions + '</b>'))
    assert.doesNotMatch(html, /public\/handbook|handbook\/map-(?:zh|en)\.svg/)
    for (const [word, id] of [['退款超时能重试吗', 'Q01'], ['refund timeout', 'Q01'], ['记忆串租户', 'Q14'], ['RAG 搜不到', 'Q55']]) {
      assert.equal(app.find(word)[0]?.i, id)
    }
    for (const q of current.qs) {
      assert.ok(app.problemDetail(q).includes(locale + 'problems/' + q.slug + '.html'))
      for (const alias of q.alias) assert.equal(app.find(alias)[0].i, q.i)
    }
  }
})

test('homepage counts, search and geometry follow newly added questions and sources', () => {
  const { value, id } = sample()
  const expanded = prepare(value), newQ = expanded.qs.find(q => q.i === id)
  assert.equal(newQ.auto, true)
  assert.equal(expanded.totals.questions, current.totals.questions + 1)
  assert.equal(expanded.totals.sources, current.totals.sources + 1)
  const keys = newQ.keys.map(k => expanded.mechanisms[k].key)
  for (const key of ['receipt', 'idempotency']) assert.ok(keys.includes(key))
  assert.equal(expanded.totals.edges, current.totals.edges + keys.length)
  for (const lang of [0, 1]) {
    const app = make(expanded, lang), html = app.html()
    assert.equal(app.find(lang ? 'seasaltverify' : '海盐退款')[0].i, id)
    for (const count of [expanded.totals.questions, expanded.totals.sources]) assert.ok(html.includes(`<b>${count}</b>`))
    assert.doesNotMatch(html, /<example>/)
    assert.match(html, new RegExp(`data-q="${id}"`))
    for (const mobile of [true, false]) {
      const chart = app.drawMap(false, mobile)
      assert.ok(chart.includes(`data-node="${id}"`))
      assert.equal(chart.split('data-node="Q').length - 1, expanded.totals.questions)
      assert.equal(chart.split('data-edge="').length - 1, expanded.totals.edges)
      assert.doesNotMatch(chart, /NaN|undefined/)
      for (const key of newQ.keys) assert.ok(chart.includes(`data-edge="${id}-${key}"`))
    }
  }
})

test('manual checks override suggested checks, including explicit empty or invalid values', () => {
  const { value, question, id } = sample()
  for (const checks of [['tracing'], []]) {
    question.atlasChecks = checks
    const data = prepare(value)
    assert.deepEqual(data.mechanisms.filter(m => m.ids.includes(id)).map(m => m.key), checks)
    assert.equal(data.qs.find(q => q.i === id).auto, false)
  }
  question.atlasChecks = ['missing-key']
  assert.throws(() => prepare(value), /atlasChecks/)
})

test('new domains receive distinct coordinates and no invented relationships', () => {
  const { value, question, id, slug } = sample()
  question.topic = '测试新领域'
  value.catalog.topics.push({ name: question.topic, icon: 'dummy-category' })
  value.english.topics[question.topic] = 'New category'
  question.title = question.first = question.terms = question.test = '星河'
  value.titles[slug] = 'Starlight'
  value.english.questions[id] = { first: 'Starlight', test: 'Starlight', terms: 'Starlight', alias: [] }
  const data = prepare(value), item = data.qs.find(q => q.i === id)
  assert.deepEqual(item.keys, [])
  assert.match(make(data, 0).problemDetail(item), /待复核/)
  for (const mobile of [true, false]) {
    const { points, edges, W, H } = makeGeometry(data, mobile)
    assert.equal(new Set(data.groups.map((_, i) => String(points['g' + i]))).size, data.groups.length)
    assert.equal(edges.length, data.totals.edges)
    for (const [x, y] of Object.values(points)) assert.ok(x > 0 && x < W && y > 0 && y < H)
  }
})

test('removed problems disappear from the home examples, map and relationships', () => {
  const value = structuredClone(input)
  const removed = value.catalog.questions.find(q => q.id === 'Q55') || value.catalog.questions.at(-1)
  value.catalog.questions = value.catalog.questions.filter(q => q.id !== removed.id)
  delete value.answers[removed.id]
  delete value.english.questions[removed.id]
  const data = prepare(value), app = make(data, 1)
  assert.ok(data.mechanisms.every(m => !m.ids.includes(removed.id)))
  assert.ok(!app.html().includes(`data-q="${removed.id}"`))
  assert.ok(!app.drawMap(false, false).includes(`data-node="${removed.id}"`))
})

test('invalid catalog input fails without generating files', () => {
  const untranslated = sample()
  delete untranslated.value.english.questions[untranslated.id]
  assert.throws(() => prepare(untranslated.value))
  const missingSource = sample()
  missingSource.question.refs = [{ key: 'invalid' }]
  assert.throws(() => prepare(missingSource.value), /unknown source/)
})
