---
description: 按故障现象查找 Agent 工程问题、排查建议、原始来源和已发布解答。
layout: page
sidebar: false
pageClass: problem-field-guide
title: Agent 工程问题库
---

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import catalog from './catalog.json'
import { answers } from './answers.mjs'

const { asOf, icons, order, topics, sources, questions } = catalog
const unique = values => [...new Set(values.filter(Boolean))]
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim()
const byId = (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })
const issueChannel = 'GitHub Issues'
const communityChannels = ['阿里云开发者社区', '魔搭社区', '稀土掘金', 'V2EX', 'CSDN', '博客园']
const preferredChannels = [issueChannel, ...communityChannels, 'Dify 社区']
const quickChannels = [['', '全部'], [issueChannel, 'GitHub'], ['阿里云开发者社区', '阿里云开发者社区'], ['魔搭社区', '魔搭社区'], ['稀土掘金', '掘金'], ['V2EX', 'V2EX']]
const records = Object.values(sources)
const projects = unique(records.map(record => record.project)).sort((a, b) => a.localeCompare(b, 'en'))
const availableChannels = unique(records.map(record => record.channel))
const channels = unique([...preferredChannels.filter(channel => availableChannels.includes(channel)), ...availableChannels])
const allTopics = [{ name: '', icon: 'all' }, ...topics]
const recommendations = new Map(order.map((suffix, i) => [`Q${suffix}`, i]))
const submitHref = 'https://github.com/aliyun/ai-agent-handbook/issues/new'

function sourceHref(value) {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch { /* Show the source label without a link. */ }
}

function chapterHref(value) {
  if (typeof value === 'string' && /^\/(?!\/)[a-z0-9/_-]+\.html(?:#[\p{L}\d_-]+)?$/iu.test(value)) return withBase(value)
}

function sourceName(source) {
  if (source.channel === issueChannel && source.number) {
    const project = source.project === 'Microsoft Agent Framework' ? 'MS Agent Framework' : source.project
    return `${project} #${source.number}`
  }
  if (source.channel === '魔搭社区') return `魔搭 · ${source.label}`
  if (['CSDN', '稀土掘金', 'V2EX', '博客园', 'Dify 社区'].includes(source.channel)) return `${source.channel} · ${source.label}`
  if (source.channel === '事故复盘') return `${source.label} 复盘`
  return source.label
}

const entries = questions.map(question => {
  const article = answers[question.id]
  const answer = article && withBase(`/problems/${article.slug}.html`)
  const evidence = question.refs.map(({ key, rel }) => {
    const source = sources[key]
    return { ...source, key, rel, name: sourceName(source), href: sourceHref(source.url) }
  })
  return {
    ...question, evidence, answer,
    chapter: chapterHref(question.chapterHref),
    regression: article?.test && { label: article.test.toUpperCase(), href: `${answer}#${article.test}` },
    checklist: article?.checklist && { label: article.checklist.toUpperCase(), href: `${answer}#${article.checklist}` },
    lab: article?.challenge && withBase(`/challenges/${article.challenge}/`),
    searchable: normalize([
      question.id, question.title, question.topic, question.terms, question.first, question.test,
      article?.checklist, article?.test,
      ...question.alias.flatMap(alias => [alias.id, alias.title, alias.test]),
      ...evidence.flatMap(source => [source.label, source.channel, source.project, source.note, source.kind, source.rel, source.repo, source.number]),
    ].join(' ')),
  }
})
const byLookupId = new Map(entries.flatMap(item => [[item.id, item], ...item.alias.map(alias => [alias.id, item])]))
const matchesEvidence = (source, project, channel) => (!project || source.project === project) && (!channel || source.channel === channel)
const coverage = channels.map(name => ({
  name, sources: records.filter(source => source.channel === name).length,
  questions: entries.filter(item => item.evidence.some(source => source.channel === name)).length,
}))
const github = records.filter(source => source.channel === issueChannel)
const githubRepos = unique(github.map(source => source.repo)).length
const githubQuestions = coverage.find(channel => channel.name === issueChannel)?.questions ?? 0
const directGithubQuestions = entries.filter(item => item.evidence.some(source => source.channel === issueChannel && source.rel === '故障报告')).length
const communitySources = records.filter(source => communityChannels.includes(source.channel)).length
const communityQuestions = entries.filter(item => item.evidence.some(source => communityChannels.includes(source.channel))).length
const sampleSources = records.filter(source => source.origin === '分层抽样').length
const materialKinds = unique(records.map(source => source.kind)).length
const indirectRelations = ['相邻案例', '对照背景', '用户提问', '选题提案']

const resources = { answer: '完整解答', challenge: '在线工程实验', regression: '回归测试', checklist: '检查清单' }
const interactive = ref(false)
const query = ref('')
const topic = ref('')
const project = ref('')
const channel = ref('')
const resource = ref('')
const sort = ref('rec')
const currentPage = ref(1)
const expanded = ref('')
const searchInput = ref(null)
const resultTitle = ref(null)
const pageSize = 10
const queryTerms = computed(() => normalize(query.value).split(/\s+/).filter(Boolean))
const anyEvidenceFilter = computed(() => Boolean(project.value || channel.value))
const sameEvidence = source => matchesEvidence(source, project.value, channel.value)
const filtered = computed(() => entries.filter(item =>
  (!anyEvidenceFilter.value || item.evidence.some(sameEvidence))
  && (!resource.value || Boolean(item[resource.value === 'challenge' ? 'lab' : resource.value]))
  && queryTerms.value.every(term => /^q\d{2}$/.test(term)
    ? byLookupId.get(term.toUpperCase()) === item
    : item.searchable.includes(term)),
))
const topicCounts = computed(() => {
  const counts = new Map([['', filtered.value.length]])
  for (const item of filtered.value) counts.set(item.topic, (counts.get(item.topic) ?? 0) + 1)
  return counts
})
const matched = computed(() => filtered.value.filter(item => !topic.value || item.topic === topic.value).sort((a, b) => {
  if (sort.value === 'count') return b.evidence.length - a.evidence.length || byId(a, b)
  if (sort.value === 'id') return byId(a, b)
  return (recommendations.get(a.id) ?? order.length) - (recommendations.get(b.id) ?? order.length) || byId(a, b)
}))
const pageCount = computed(() => Math.ceil(matched.value.length / pageSize))
const visibleRows = computed(() => matched.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize).map(item => {
  let eligible = item.evidence.filter(sameEvidence)
  if (!anyEvidenceFilter.value) {
    eligible = eligible.filter(source => !['仅索引片段', '原帖未核'].includes(source.verification))
    const community = eligible.findIndex(source => communityChannels.includes(source.channel))
    if (community > 1) eligible = [eligible[0], eligible[community], ...eligible.slice(1, community), ...eligible.slice(community + 1)]
  }
  return { item, sources: eligible.slice(0, 2), alias: item.alias.find(aliasMatchesQuery) }
}))
const activeFilters = computed(() => [topic.value, project.value, channel.value, resources[resource.value], query.value.trim() && `“${query.value.trim()}”`].filter(Boolean))

function aliasMatchesQuery(alias) {
  return queryTerms.value.includes(normalize(alias.id)) || (queryTerms.value.length > 0 && normalize(alias.title) === normalize(query.value))
}

watch([query, topic, project, channel, resource, sort], () => {
  currentPage.value = 1
  expanded.value = ''
}, { flush: 'sync' })

function focusResults() {
  resultTitle.value?.focus({ preventScroll: true })
  resultTitle.value?.scrollIntoView({ block: 'start' })
}

function changePage(page) {
  if (page < 1 || page > pageCount.value || page === currentPage.value) return
  currentPage.value = page
  expanded.value = ''
  focusResults()
}

function updateQuery(value) {
  query.value = value
  const url = new URL(window.location.href)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  if (questionFromHash(readHash(url))) url.hash = ''
  lastLocation = url.search + url.hash
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
}

function handleSearchInput(event) {
  if (!event.isComposing && !event.target.composing) updateQuery(event.target.value)
}

function clearSearch() {
  updateQuery('')
  searchInput.value?.focus()
}

function resetFilters(focusSearch = true) {
  topic.value = ''
  project.value = ''
  channel.value = ''
  resource.value = ''
  updateQuery('')
  if (focusSearch) searchInput.value?.focus()
}

function chooseTopic(name) {
  topic.value = name
  focusResults()
}

function toggleHint(id) {
  expanded.value = expanded.value === id ? '' : id
}

const legacyTopics = {
  'catalog-tools': '任务与工具调用',
  'catalog-recovery': '长任务与恢复',
  '工具调用与任务恢复': '任务与工具调用',
  'catalog-memory': '上下文与记忆',
  'catalog-multi-agent': '多 Agent 协作',
  'catalog-permissions': '安全与权限',
  'catalog-diagnostics': '观测与诊断',
  'catalog-performance': '成本与模型路由',
  'catalog-evaluation': '评测与回归',
  'catalog-regression': '评测与回归',
  'catalog-evolution': 'Skill 与自进化',
}

function readHash(url) {
  try { return decodeURIComponent(url.hash.slice(1)) } catch { return '' }
}

function questionFromHash(hash) {
  if (hash === 'q01-·-退款请求超时-agent-能再发一次吗') return 'Q01'
  const id = /^(?:(?:hint|related)-)?(q\d{2})$/i.exec(hash)?.[1].toUpperCase()
  return byLookupId.has(id) ? id : ''
}

let lastLocation = ''
function applyLocation() {
  const url = new URL(window.location.href)
  const locationKey = url.search + url.hash
  if (locationKey === lastLocation) return
  lastLocation = locationKey
  const hash = readHash(url)
  const hashId = questionFromHash(hash)
  topic.value = !url.searchParams.has('q') && Object.hasOwn(legacyTopics, hash) ? legacyTopics[hash] : ''
  project.value = ''
  channel.value = ''
  resource.value = ''
  const value = url.searchParams.get('q') ?? hashId
  query.value = value
  const id = normalize(value).toUpperCase()
  const item = byLookupId.get(id)
  if (item && (hashId || id !== item.id)) expanded.value = item.id
  if (hashId || topic.value) nextTick(focusResults)
}

const drawer = ref(null)
const closeButton = ref(null)
const drawerItem = ref(null)
const isMethod = ref(false)
let opener = null
let focusAfterClose = null
const drawerEvidence = computed(() => (drawerItem.value?.evidence ?? []).slice().sort((a, b) => Number(sameEvidence(b)) - Number(sameEvidence(a))))
const drawerMatchedCount = computed(() => drawerEvidence.value.filter(sameEvidence).length)

async function openDrawer(event, item = null) {
  const dialog = drawer.value
  if (!dialog.open) opener = event.currentTarget
  drawerItem.value = item
  isMethod.value = !item
  await nextTick()
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  closeButton.value?.focus({ preventScroll: true })
}

function closeDrawer() { drawer.value?.close() }
function onDrawerClose() {
  if (focusAfterClose) focusAfterClose()
  else if (opener?.isConnected) opener.focus({ preventScroll: true })
  else resultTitle.value?.focus({ preventScroll: true })
  opener = null
  focusAfterClose = null
}

function browseChannel(name) {
  resetFilters(false)
  channel.value = name
  focusAfterClose = focusResults
  closeDrawer()
}

function clickBackdrop(event) {
  if (event.target !== drawer.value) return
  const rect = drawer.value.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDrawer()
}

function sourceMetadata(source) {
  const state = { open: '未关闭（核查时）', closed: '已关闭（核查时）' }[source.state]
  return unique([source.channel, source.kind, source.project, source.date, state, source.origin]).join(' · ')
}

function focusCatalogSearch(event) {
  if (event.defaultPrevented || event.isComposing || drawer.value?.open) return
  const editing = event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
  const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !editing
  const platformShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k'
  if (slash || platformShortcut) {
    event.preventDefault()
    event.stopImmediatePropagation()
    searchInput.value?.focus()
  } else if (event.key === 'Escape' && event.target === searchInput.value && query.value) {
    event.preventDefault()
    clearSearch()
  }
}

onMounted(() => {
  applyLocation()
  // Do not accept input until the static page has its client event handlers.
  interactive.value = true
  window.addEventListener('hashchange', applyLocation)
  window.addEventListener('popstate', applyLocation)
  window.addEventListener('keydown', focusCatalogSearch, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', applyLocation)
  window.removeEventListener('popstate', applyLocation)
  window.removeEventListener('keydown', focusCatalogSearch, true)
})
</script>

<main id="home" class="problem-catalog">
  <section class="catalog-hero" aria-labelledby="catalog-title">
    <div class="catalog-intro">
      <div class="catalog-eyebrow"><span>AI AGENT HANDBOOK</span><span class="catalog-divider" aria-hidden="true"></span><span>FIELD GUIDE</span></div>
      <span id="agent-工程问题库" class="catalog-anchor"></span>
      <h1 id="catalog-title">工程问题库</h1>
      <p class="catalog-lead">从故障现象找到排查方法，回到原始案例验证判断。</p>
      <div class="catalog-search" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.search" /></svg>
        <input id="query" ref="searchInput" :disabled="!interactive" v-model="query" @input="handleSearchInput" type="search" autocomplete="off" aria-label="搜索工程问题" aria-keyshortcuts="/ Control+K Meta+K" placeholder="搜索问题、报错信息、项目名或题号">
        <button v-if="query" class="catalog-clear" type="button" :disabled="!interactive" aria-label="清空搜索" @click="clearSearch">×</button>
        <kbd v-else aria-hidden="true">/</kbd>
      </div>
      <div class="catalog-facts">
        <span><strong>{{ entries.length }}</strong> 道工程题</span><i aria-hidden="true"></i>
        <span><strong>{{ projects.length }}</strong> 个项目与平台</span><i aria-hidden="true"></i>
        <span><strong>{{ records.length }}</strong> 条来源</span>
        <button type="button" :disabled="!interactive" aria-haspopup="dialog" @click="openDrawer($event)">查看依据 <span aria-hidden="true">↗</span></button>
      </div>
    </div>
    <img class="catalog-plate" :src="withBase('/problem-field-guide.svg')" width="440" height="258" alt="">
  </section>

  <div class="catalog-grid">
    <aside class="catalog-topics" aria-label="问题分类">
      <h2>问题分类</h2>
      <div class="catalog-topic-list">
        <button v-for="item in allTopics" :key="item.name" type="button" :disabled="!interactive" :aria-pressed="topic === item.name" @click="chooseTopic(item.name)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>
          {{ item.name || '全部问题' }} <small aria-hidden="true">{{ topicCounts.get(item.name) ?? 0 }}</small>
        </button>
      </div>
      <button class="catalog-sidebar-note" type="button" :disabled="!interactive" aria-haspopup="dialog" @click="openDrawer($event)"><strong>这些问题从哪来？ <span aria-hidden="true">↗</span></strong>查看来源依据和选题方法</button>
    </aside>
    <section class="catalog-results" aria-labelledby="catalog-category">
      <span v-for="(_, anchor) in legacyTopics" :id="anchor" :key="anchor" class="catalog-anchor"></span>
      <span id="q01-·-退款请求超时-agent-能再发一次吗" class="catalog-anchor"></span>
      <div class="catalog-bar">
        <div class="catalog-heading">
          <h2 id="catalog-category" ref="resultTitle" tabindex="-1">{{ topic || '全部问题' }}</h2>
          <span role="status">{{ matched.length }} 题</span>
        </div>
        <div class="catalog-filters">
          <label class="catalog-pick catalog-pick-mobile">
            <select :disabled="!interactive" id="cat" v-model="topic" aria-label="问题分类">
              <option v-for="item in allTopics" :key="item.name" :value="item.name">{{ item.name || '全部分类' }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick" :class="{ 'is-active': project }">
            <select :disabled="!interactive" id="project" v-model="project" aria-label="按项目筛选">
              <option value="">全部项目</option>
              <option v-for="name in projects" :key="name" :value="name">{{ name }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick" :class="{ 'is-active': channel }">
            <select :disabled="!interactive" id="channel" v-model="channel" aria-label="按来源筛选">
              <option value="">全部来源</option>
              <option v-for="name in channels" :key="name" :value="name">{{ name }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick" :class="{ 'is-active': resource }">
            <select :disabled="!interactive" id="resource" v-model="resource" aria-label="筛选资源">
              <option value="">全部资源</option>
              <option v-for="(label, value) in resources" :key="value" :value="value">{{ label }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick">
            <select :disabled="!interactive" id="order" v-model="sort" aria-label="排序方式">
              <option value="rec">推荐排序</option>
              <option value="id">题号升序</option>
              <option value="count">来源数量</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
        </div>
      </div>
      <div class="catalog-shortcuts" role="group" aria-label="常用来源">
        <span aria-hidden="true">常用来源</span>
        <button v-for="[name, label] in quickChannels" :key="name" type="button" :disabled="!interactive" :aria-pressed="channel === name" @click="channel = name">{{ label }}</button>
      </div>
      <div v-if="activeFilters.length" class="catalog-selection">
        <span>{{ activeFilters.join(' · ') }}</span>
        <button type="button" :disabled="!interactive" @click="resetFilters()">清除筛选 <span aria-hidden="true">×</span></button>
      </div>
      <div v-if="!matched.length" class="catalog-empty">
        <p><strong>没有符合这些条件的问题</strong></p>
        <p>项目与来源须对应同一条材料。试试换个搜索词，或减少一个筛选条件。</p>
        <button type="button" :disabled="!interactive" @click="resetFilters()">查看全部 {{ entries.length }} 题</button>
      </div>
      <div v-else class="catalog-titles">
        <span>编号</span><span>工程问题</span>
        <span>问题来源 <button type="button" :disabled="!interactive" aria-label="了解证据类型" aria-haspopup="dialog" @click="openDrawer($event)"><span aria-hidden="true">ⓘ</span></button></span>
      </div>
      <ul v-if="matched.length" class="catalog-list" role="list">
        <li v-for="{ item, sources: shown, alias } in visibleRows" :key="item.id" :id="item.id" class="catalog-entry" :class="{ 'is-published': item.answer }">
          <span class="catalog-id">{{ item.id }}</span>
          <div class="catalog-body">
            <a v-if="item.answer" class="catalog-question" :href="item.answer">{{ item.title }}</a>
            <button v-else type="button" :disabled="!interactive" class="catalog-question" :aria-expanded="expanded === item.id" :aria-controls="`hint-${item.id}`" @click="toggleHint(item.id)">{{ item.title }}</button>
            <div class="catalog-meta">
              <span>{{ item.topic }}</span><i aria-hidden="true"></i>
              <button class="catalog-toggle" type="button" :disabled="!interactive" :aria-expanded="expanded === item.id" :aria-controls="`hint-${item.id}`" @click="toggleHint(item.id)">先查什么 <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg></button>
              <a v-if="item.answer" class="catalog-resource catalog-badge" :href="item.answer">完整解答</a>
              <a v-if="item.checklist" :href="item.checklist.href">{{ item.checklist.label }} 检查清单</a>
              <a v-if="item.regression" :href="item.regression.href">{{ item.regression.label }} 回归测试</a>
              <a v-if="item.lab" :href="item.lab">在线工程实验</a>
              <a v-if="!item.answer && item.chapter" :href="item.chapter">相关章节</a>
              <span v-if="item.advanced" class="catalog-badge catalog-gold">进阶</span>
              <span v-if="alias" class="catalog-badge catalog-gold">含旧题 {{ alias.id }}</span>
            </div>
          </div>
          <div class="catalog-sources">
            <span class="catalog-source-label">来源</span>
            <div v-for="(source, index) in shown" :key="source.key" class="catalog-source-line">
              <a v-if="source.href" :href="source.href" target="_blank" rel="noopener noreferrer" :title="`${source.rel} · ${source.note}`">{{ source.name }} <span class="catalog-external" aria-hidden="true">↗</span></a>
              <span v-else>{{ source.name }}</span>
              <small v-if="['仅索引片段', '原帖未核'].includes(source.verification)">{{ source.verification }}</small>
              <button v-if="index === shown.length - 1 && item.evidence.length > shown.length" class="catalog-more" type="button" :disabled="!interactive" :aria-label="`查看 ${item.id} 的全部 ${item.evidence.length} 条来源`" aria-haspopup="dialog" @click="openDrawer($event, item)">+{{ item.evidence.length - shown.length }}</button>
            </div>
          </div>
          <button class="catalog-arrow" type="button" :disabled="!interactive" :aria-label="`查看 ${item.id} 来源详情`" aria-haspopup="dialog" @click="openDrawer($event, item)"><span aria-hidden="true">›</span></button>
          <div v-show="expanded === item.id" :id="`hint-${item.id}`" class="catalog-hint">
            <p><strong>先查什么</strong>{{ item.first }}</p>
            <p><strong>建议验证</strong>{{ item.test }}</p>
            <p v-if="item.regression" class="catalog-hint-note">已发布的可运行示例另见 <a :href="item.regression.href">{{ item.regression.label }} 回归测试</a>。</p>
            <p v-else class="catalog-hint-note">这是一项建议，本题未提供已发布的可运行测试。</p>
            <details v-for="old in item.alias" :key="old.id" :open="aliasMatchesQuery(old) || undefined">
              <summary>合并收录 · {{ old.id }} {{ old.title }}</summary>
              <p><strong>建议验证</strong>{{ old.test }}</p>
            </details>
            <a class="catalog-share" :href="withBase(`/problems/?q=${item.id}`)" target="_self">本题链接</a>
          </div>
        </li>
      </ul>
      <nav v-if="pageCount" class="catalog-pager" aria-label="问题分页">
        <span>共 {{ matched.length }} 题</span>
        <div>
          <button type="button" :disabled="!interactive || currentPage === 1" @click="changePage(currentPage - 1)">上一页</button>
          <button v-for="page in pageCount" :key="page" type="button" :disabled="!interactive" :aria-label="`第 ${page} 页`" :aria-current="page === currentPage ? 'page' : undefined" @click="changePage(page)">{{ page }}</button>
          <button type="button" :disabled="!interactive || currentPage === pageCount" @click="changePage(currentPage + 1)">下一页</button>
        </div>
      </nav>
    </section>
  </div>

  <footer class="catalog-footer">
    <p>AI Agent Handbook <span aria-hidden="true">·</span> 阿里云与社区贡献者共同维护</p>
    <button type="button" :disabled="!interactive" aria-haspopup="dialog" @click="openDrawer($event)">问题来源与维护方法 <span aria-hidden="true">↗</span></button>
    <a :href="submitHref" target="_blank" rel="noopener noreferrer">提交工程问题 <span aria-hidden="true">↗</span></a>
  </footer>

  <dialog ref="drawer" class="catalog-drawer" aria-labelledby="catalog-dialog-title" @close="onDrawerClose" @click="clickBackdrop">
    <div class="catalog-modal-head">
      <span class="catalog-eyebrow">{{ isMethod ? 'FIELD GUIDE  /  选题方法' : `${drawerItem?.id ?? ''}  /  ${drawerItem?.topic ?? ''}` }}</span>
      <button ref="closeButton" class="catalog-close" type="button" :disabled="!interactive" aria-label="关闭" @click="closeDrawer">×</button>
    </div>
    <div v-if="isMethod" class="catalog-modal">
      <h2 id="catalog-dialog-title">这些问题从哪里来？</h2>
      <p>选题资料整理于 {{ asOf }}。{{ materialKinds }} 类材料，按链接去重共 {{ records.length }} 条。同一份材料可用于多道题；各条材料分别注明查阅范围。附件快照不代表已回看原帖。</p>
      <div class="catalog-explanation">
        <strong>读懂来源标记</strong>
        <p>「故障报告」描述与本题相同的核心失效环节；「相邻案例」只覆盖部分现象；「用户提问」不代表平台已确认根因。文档、研究和复盘用于理解工程机制或后果。Issue 已关闭不等于问题已修复，也不代表当前版本仍会复现。</p>
      </div>
      <h3>按来源浏览</h3>
      <p>来源指材料发布在哪里，项目指材料涉及的产品、代码库或平台。组合筛选时，同一条材料须同时满足两个条件。按来源数量排序使用每题引用总数，并非发生频率。</p>
      <div class="catalog-source-directory">
        <button v-for="entry in coverage" :key="entry.name" type="button" :disabled="!interactive" @click="browseChannel(entry.name)">{{ entry.name }} <small>{{ entry.sources }} 条 · {{ entry.questions }} 题</small></button>
      </div>
      <h3>证据覆盖到了哪里？</h3>
      <p>{{ github.length }} 条 GitHub Issues 来自 {{ githubRepos }} 个仓库，关联 {{ githubQuestions }} 题；其中 {{ directGithubQuestions }} 题至少有一条 GitHub 报告对应核心症状。社区材料也可能只是问答、背景或方法参考。</p>
      <p>阿里云开发者社区、魔搭社区、掘金、V2EX、CSDN 和博客园提供 {{ communitySources }} 条材料，涉及 {{ communityQuestions }} 题。部分魔搭帖仅查阅到索引片段，已在对应材料中标明。</p>
      <p>按附件的选题记录，初始样本来自 10 个仓库在 2026 年 11 月 23 日至 12 月 22 日期间的公开 Issue，后续按缺口补查。本页引用了其中 {{ sampleSources }} 条样本和 {{ records.length - sampleSources }} 条补查材料。补查包含历史报告；这些数字不是发生率，链接数也不等于独立事故数。</p>
      <h3>建议怎样滚动更新</h3>
      <ol>
        <li>每周收集新增、重开的 Issue 和社区原帖。按失效步骤、触发条件和修复方法去重，转帖追溯首发。</li>
        <li>每两周用独立案例和最小复现核对。排查路径相同就补证据，不同再立新题，证据有限的风险注明边界。</li>
        <li>每月核查受影响版本、关闭原因、失效链接和读者反馈，用新故障回测排查建议。</li>
      </ol>
      <p>内部工单、生产日志和持续用户回访尚未接入。欢迎提交版本、最小输入、预期和实际结果，请先去除身份信息与密钥。</p>
      <div class="catalog-drawer-actions"><a class="catalog-outline" :href="submitHref" target="_blank" rel="noopener noreferrer">提交案例 <span aria-hidden="true">↗</span></a></div>
    </div>
    <div v-else-if="drawerItem" class="catalog-modal">
      <h2 id="catalog-dialog-title">{{ drawerItem.title }}</h2>
      <h3>问题来源 · {{ drawerEvidence.length }} 条</h3>
      <p>材料用于提炼或复核本题，不一定描述同一故障。原帖只代表当时的环境，验收步骤由手册编辑设计。</p>
      <p v-if="anyEvidenceFilter">{{ drawerMatchedCount }} 条符合当前项目与来源筛选，已排在前面；下方仍显示本题全部材料。</p>
      <ul class="catalog-evidence" role="list">
        <li v-for="source in drawerEvidence" :key="source.key" class="catalog-ref">
          <h4>
            <a v-if="source.href" :href="source.href" target="_blank" rel="noopener noreferrer">{{ source.name }} <span class="catalog-external" aria-hidden="true">↗</span></a>
            <span v-else>{{ source.name }}</span>
            <span class="catalog-badge" :class="{ 'catalog-gold': indirectRelations.includes(source.rel) }">{{ source.rel }}</span>
          </h4>
          <p>{{ source.note }}</p>
          <small>{{ sourceMetadata(source) }} · {{ source.verification }}<template v-if="source.checked"> {{ source.checked }}</template></small>
          <small v-if="source.scope">查阅范围：{{ source.scope }}</small>
        </li>
      </ul>
      <div class="catalog-drawer-actions">
        <button type="button" :disabled="!interactive" class="catalog-outline" @click="openDrawer($event)">查看来源说明</button>
        <button type="button" :disabled="!interactive" @click="closeDrawer">返回</button>
      </div>
    </div>
  </dialog>
</main>

<style scoped>
.problem-catalog {
  --guide-line: var(--field-guide-line, var(--vp-c-divider));
  --guide-green: var(--vp-c-brand-1);
  --guide-dim: var(--vp-c-text-2);
  --guide-tone: var(--vp-c-bg-soft);
  --guide-surface: var(--vp-c-bg-elv);
  --guide-tint: var(--vp-c-brand-soft);
  --guide-gold: #895815;
  --guide-sand: #f6ecd8;
  --guide-search-line: #92afa4;
  width: min(1220px, 92%);
  margin: auto;
  font: 15px/1.7 var(--vp-font-family-base);
  color-scheme: light;
}
:global(.dark .problem-catalog) {
  --guide-gold: #f2c88b;
  --guide-sand: #3d3323;
  --guide-search-line: #5b786b;
  color-scheme: dark;
}
.problem-catalog :is(a, button, select, summary):focus-visible { outline: 2px solid var(--guide-green); outline-offset: 3px; }
.problem-catalog :is(a, button):hover { color: var(--guide-green); }
.problem-catalog a:hover { text-decoration: underline; text-underline-offset: 4px; }
.problem-catalog svg { width: 17px; height: 17px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.catalog-hero, .catalog-results, .catalog-entry, .catalog-heading h2, .catalog-anchor { scroll-margin-top: calc(var(--vp-nav-height) + 16px); }
.catalog-anchor { display: block; }
.catalog-hero { display: grid; grid-template-columns: 1.5fr 1fr; align-items: center; gap: 30px; padding: 37px 0 32px; border-bottom: 1px solid var(--guide-line); }
.catalog-intro { min-width: 0; }
.catalog-eyebrow { display: flex; align-items: center; gap: 12px; color: var(--guide-green); font: 650 11px/1.5 var(--vp-font-family-mono); letter-spacing: 1.65px; }
.catalog-divider { width: 38px; height: 1px; background: currentColor; opacity: .65; }
.catalog-hero h1 { margin: 9px 0 8px; font-size: clamp(40px, 3.8vw, 54px); line-height: 1.27; letter-spacing: -1.5px; font-weight: 700; }
.catalog-lead { font-size: 16px; color: var(--guide-dim); }
.catalog-plate { width: 100%; max-width: 404px; height: auto; justify-self: end; margin-right: 4%; }
:global(.dark .problem-catalog .catalog-plate) { filter: brightness(.88); }
.catalog-search { display: flex; align-items: center; gap: 12px; height: 50px; max-width: 624px; margin-top: 21px; padding: 0 14px; border: 1px solid var(--guide-search-line); border-radius: 9px; background: var(--guide-surface); box-shadow: 0 3px 6px #162b2404; }
.catalog-search:focus-within { border-color: var(--guide-green); box-shadow: 0 0 0 3px var(--guide-tint); }
.catalog-search svg { width: 21px; height: 21px; color: var(--guide-green); }
.catalog-search input { min-width: 0; flex: 1; height: 100%; outline: none; font: inherit; color: var(--vp-c-text-1); }
.catalog-search input::placeholder { color: var(--guide-dim); opacity: 1; }
.catalog-search input::-webkit-search-cancel-button { display: none; }
.catalog-search kbd { border: 1px solid var(--guide-line); border-radius: 5px; color: var(--guide-dim); font: 14px/23px var(--vp-font-family-mono); text-align: center; width: 25px; flex: none; background: var(--vp-c-bg); }
.catalog-clear { min-width: 26px; font-size: 22px; line-height: 1; color: var(--guide-dim); }
.catalog-facts { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; margin-top: 12px; color: var(--guide-dim); font-size: 13px; }
.catalog-facts strong { color: var(--vp-c-text-1); font: 650 14px var(--vp-font-family-mono); }
.catalog-facts i { height: 11px; width: 1px; background: var(--guide-line); }
.catalog-facts button { color: var(--guide-green); }
.catalog-grid { display: grid; grid-template-columns: 218px minmax(0, 1fr); gap: 37px; margin: 31px 0 65px; }
.catalog-topics { border-right: 1px solid var(--guide-line); padding-right: 20px; }
.catalog-topics h2 { margin: 5px 0 15px; font-size: 14px; font-weight: 650; }
.catalog-topic-list { display: grid; gap: 3px; }
.catalog-topic-list button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border-radius: 6px; text-align: left; font-size: 14px; color: var(--guide-dim); }
.catalog-topic-list small { margin-left: auto; font: 13px var(--vp-font-family-mono); }
.catalog-topic-list button:hover { background: var(--guide-tone); }
.catalog-topic-list [aria-pressed='true'], .catalog-shortcuts [aria-pressed='true'] { background: var(--guide-tint); color: var(--guide-green); font-weight: 650; }
.catalog-sidebar-note { width: 100%; border-top: 1px solid var(--guide-line); margin-top: 15px; padding: 19px 0; text-align: left; color: var(--guide-dim); font-size: 12px; }
.catalog-sidebar-note strong { display: block; color: var(--guide-green); font-size: 14px; margin-bottom: 4px; }
.catalog-bar, .catalog-heading, .catalog-filters { display: flex; align-items: center; }
.catalog-bar { justify-content: space-between; flex-wrap: wrap; gap: 10px; }
.catalog-heading { gap: 12px; }
.catalog-heading h2 { font-size: 23px; line-height: 1.55; font-weight: 660; letter-spacing: -.4px; }
.catalog-heading [role='status'] { color: var(--guide-dim); font-size: 13px; white-space: nowrap; }
.catalog-filters { gap: 9px; }
.catalog-pick { display: block; position: relative; max-width: 205px; min-width: 0; }
.catalog-pick-mobile { display: none; }
.catalog-pick select { display: block; appearance: none; max-width: 100%; padding: 6px 31px 6px 12px; color: var(--vp-c-text-1); background: var(--guide-surface); border: 1px solid var(--guide-line); border-radius: 7px; font-size: 13px; line-height: 22px; text-overflow: ellipsis; cursor: pointer; }
.catalog-pick svg { position: absolute; right: 11px; top: 50%; transform: translateY(-50%); width: 13px; height: 13px; color: var(--guide-dim); pointer-events: none; }
.catalog-pick select:hover, .catalog-pick.is-active select { border-color: var(--guide-green); color: var(--guide-green); }
.catalog-pick :is(#project, #channel) { width: 138px; }
.catalog-pick.is-active :is(#project, #channel) { width: auto; min-width: 130px; }
.catalog-shortcuts, .catalog-selection { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: 11px 0 16px; color: var(--guide-dim); font-size: 13px; }
.catalog-shortcuts > span { margin-right: 4px; font-size: 12px; }
.catalog-shortcuts button { padding: 4px 10px; border-radius: 6px; white-space: nowrap; }
.catalog-shortcuts button:not([aria-pressed='true']):hover, .catalog-pager button:not(:disabled, [aria-current]):hover { background: var(--guide-tone); }
.catalog-selection { justify-content: space-between; margin-top: 0; padding: 8px 12px; border-radius: 6px; background: var(--guide-tint); color: var(--guide-green); }
.catalog-selection > span, .catalog-ref p { overflow-wrap: anywhere; }
.catalog-selection button { flex: none; }
.catalog-selection button:hover, .catalog-facts button:hover, .catalog-meta button:hover { text-decoration: underline; text-underline-offset: 4px; }
.catalog-titles, .catalog-entry { display: grid; grid-template-columns: 51px minmax(0, 1fr) minmax(190px, 29%) 24px; align-items: center; gap: 12px; padding: 0 10px; }
.catalog-titles { padding-block: 8px; border-top: 1px solid var(--guide-line); border-radius: 5px 5px 0 0; background: var(--guide-tone); color: var(--guide-dim); font-size: 12px; font-weight: 570; }
.catalog-titles button { min-width: 22px; }
.catalog-entry { padding-block: 17px; border-bottom: 1px solid var(--guide-line); }
.catalog-entry:hover { background: var(--guide-surface); }
.catalog-id { align-self: start; padding-top: 4px; color: var(--guide-green); font: 500 15px var(--vp-font-family-mono); }
.catalog-question { display: block; width: fit-content; text-align: left; font-weight: 600; font-size: 16px; line-height: 1.55; }
.catalog-question:hover { text-decoration: underline; text-underline-offset: 4px; }
.catalog-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; margin-top: 6px; color: var(--guide-dim); font-size: 12.5px; line-height: 1.65; }
.catalog-meta > i { height: 12px; border-left: 1px solid var(--guide-line); }
.catalog-meta :is(button, a) { color: var(--guide-green); }
.catalog-toggle { display: inline-flex; gap: 3px; align-items: center; }
.catalog-toggle svg { width: 13px; height: 13px; }
.catalog-toggle[aria-expanded='true'] svg { transform: rotate(180deg); }
.catalog-badge { display: inline-block; padding: 2px 7px; border-radius: 4px; background: var(--guide-tint); color: var(--guide-green); font-size: 11.5px; line-height: 1.6; white-space: nowrap; }
.catalog-gold { background: var(--guide-sand); color: var(--guide-gold); }
.catalog-sources { display: grid; gap: 5px; color: var(--guide-dim); font-size: 12.5px; line-height: 1.45; }
.catalog-source-label { display: none; font-size: 11px; }
.catalog-source-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
.catalog-source-line a { color: var(--guide-green); overflow-wrap: anywhere; }
.catalog-external { font-size: 12px; opacity: .8; }
.catalog-more { padding: 0 6px; border: 1px solid var(--guide-line); border-radius: 5px; color: var(--guide-dim); font: 12px/19px var(--vp-font-family-mono); }
.catalog-arrow { align-self: start; color: var(--guide-dim); font-size: 22px; line-height: 25px; }
.catalog-hint { grid-column: 2 / -1; padding: 11px 15px; border-left: 2px solid var(--guide-green); background: var(--guide-tone); font-size: 14px; line-height: 1.75; }
.catalog-hint p + p, .catalog-hint details { margin-top: 6px; }
.catalog-hint strong { margin-right: .7em; color: var(--guide-green); }
.catalog-hint a, .catalog-hint summary { color: var(--guide-green); }
.catalog-hint summary { cursor: pointer; }
.catalog-hint-note, .catalog-share { color: var(--guide-dim); font-size: 13px; }
.catalog-share { display: inline-block; margin-top: 6px; }
.catalog-pager { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-top: 21px; color: var(--guide-dim); font-size: 13px; }
.catalog-pager div { display: flex; gap: 3px; }
.catalog-pager button { min-width: 31px; padding: 4px 9px; border-radius: 5px; }
.catalog-pager button[aria-current='page'] { background: var(--guide-green); color: var(--vp-c-bg); }
.catalog-pager button:disabled { cursor: default; opacity: .5; }
.catalog-empty { padding: 56px 10px; text-align: center; color: var(--guide-dim); }
.catalog-empty p + p { margin: 8px 0; }
.catalog-empty button { color: var(--guide-green); text-decoration: underline; }
.catalog-footer { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 22px; padding: 24px 0 32px; border-top: 1px solid var(--guide-line); color: var(--guide-dim); font-size: 13px; }
.catalog-footer p { margin-right: auto; }
.catalog-footer p span { margin: 0 5px; }
.catalog-drawer { position: fixed; inset: 0; margin: auto; width: min(645px, 93vw); max-height: 89dvh; padding: 0; border: 1px solid var(--guide-line); border-radius: 15px; background: var(--guide-surface); color: var(--vp-c-text-1); box-shadow: 0 25px 75px #142d2530; overflow: auto; overscroll-behavior: contain; }
.catalog-drawer::backdrop { background: #102c2680; }
:global(body:has(.catalog-drawer[open])) { overflow: hidden; }
.catalog-modal-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 28px; border-bottom: 1px solid var(--guide-line); background: var(--guide-surface); }
.catalog-close { display: grid; place-items: center; width: 34px; height: 34px; flex: none; border: 1px solid var(--guide-line); border-radius: 50%; font-size: 21px; line-height: 1; }
.catalog-modal { padding: 23px 28px 30px; }
.catalog-modal h2 { margin-bottom: 14px; font-size: 24px; font-weight: 660; line-height: 1.5; }
.catalog-modal h3 { margin: 20px 0 6px; font-size: 16px; font-weight: 650; }
.catalog-modal p, .catalog-modal ol { color: var(--guide-dim); font-size: 14px; line-height: 1.8; }
.catalog-modal p + p, .catalog-modal ol li + li { margin-top: 7px; }
.catalog-modal ol { margin: 5px 0 12px; padding-left: 20px; }
.catalog-explanation { margin: 15px 0; padding: 15px 18px; border-radius: 9px; background: var(--guide-tint); }
.catalog-explanation strong { color: var(--guide-green); }
.catalog-explanation p { margin-top: 4px; color: var(--vp-c-text-1); }
.catalog-source-directory { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin: 14px 0; }
.catalog-source-directory button { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px; padding: 8px 10px; border: 1px solid var(--guide-line); border-radius: 7px; text-align: left; font-size: 13px; overflow-wrap: anywhere; }
.catalog-source-directory button:hover { border-color: var(--guide-green); }
.catalog-source-directory small, .catalog-ref small { color: var(--guide-dim); font-size: 12px; }
.catalog-ref { padding: 14px 0; border-bottom: 1px solid var(--guide-line); }
.catalog-ref h4 { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 10px; margin-bottom: 4px; font-weight: 600; }
.catalog-ref a { color: var(--guide-green); overflow-wrap: anywhere; }
.catalog-ref small { display: block; margin-top: 3px; line-height: 1.6; }
.catalog-drawer-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 18px; font-size: 14px; color: var(--guide-green); }
.catalog-outline { padding: 7px 12px; border: 1px solid var(--guide-line); border-radius: 7px; font-weight: 570; }
@media (max-width: 1080px) {
  .catalog-grid { grid-template-columns: 188px minmax(0, 1fr); gap: 22px; }
  .catalog-topics { padding-right: 12px; }
  .catalog-topic-list button { gap: 6px; padding: 8px; font-size: 13px; }
  .catalog-titles, .catalog-entry { grid-template-columns: 42px minmax(0, 1fr) 29% 20px; gap: 8px; padding-inline: 5px; }
  .catalog-sources { font-size: 12px; }
  .catalog-heading h2 { font-size: 20px; }
  .catalog-pick { max-width: 154px; }
  .catalog-hero { padding-top: 28px; }
  .catalog-plate { margin: 0; }
}
@media (max-width: 890px) {
  .catalog-grid { display: block; margin: 22px 0 45px; }
  .catalog-topics { display: none; }
  .catalog-pick-mobile { display: block; }
  .catalog-filters { flex-wrap: wrap; gap: 6px; }
  .catalog-hero { grid-template-columns: 1.6fr 1fr; gap: 15px; }
  .catalog-lead { font-size: 14px; }
  .catalog-facts { gap: 9px; }
  .catalog-pick { max-width: 135px; }
  .catalog-pick.is-active :is(#project, #channel) { min-width: 0; }
}
@media (max-width: 720px) {
  .problem-catalog { width: 91%; }
  .catalog-hero { position: relative; display: block; padding: 25px 0 18px; }
  .catalog-eyebrow { gap: 7px; font-size: 10px; letter-spacing: 1.25px; }
  .catalog-divider { width: 22px; }
  .catalog-hero h1 { margin: 8px 0 12px; font-size: 34px; letter-spacing: -.9px; }
  .catalog-lead { max-width: 63%; font-size: 13px; line-height: 1.65; }
  .catalog-plate { position: absolute; top: 16%; right: 0; width: 35%; max-width: 160px; pointer-events: none; }
  .catalog-search { max-width: none; margin-top: 19px; height: 44px; padding: 0 10px; gap: 8px; }
  .catalog-search input { font-size: 16px; }
  .catalog-search input::placeholder { font-size: 14px; }
  .catalog-facts { gap: 5px 9px; font-size: 12px; }
  .catalog-facts strong { font-size: 13px; }
  .catalog-search kbd, .catalog-titles { display: none; }
  .catalog-bar { display: block; }
  .catalog-filters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 10px; }
  .catalog-pick { max-width: none; }
  .catalog-pick select, .catalog-pick :is(#project, #channel), .catalog-pick.is-active :is(#project, #channel) { width: 100%; min-width: 0; padding: 6px 17px 6px 7px; line-height: 21px; font-size: 12.5px; }
  .catalog-pick svg { right: 5px; width: 11px; height: 11px; }
  .catalog-shortcuts { gap: 4px; margin: 10px 0; font-size: 12px; }
  .catalog-shortcuts button { padding: 5px 6px; }
  .catalog-shortcuts > span { display: none; }
  .catalog-entry { grid-template-columns: 39px minmax(0, 1fr) 22px; padding: 15px 0 16px; gap: 7px 4px; }
  .catalog-entry:first-child { border-top: 1px solid var(--guide-line); }
  .catalog-id { font-size: 14px; padding-top: 3px; }
  .catalog-question { font-size: 15.5px; }
  .catalog-meta { gap: 4px 7px; font-size: 12px; }
  .catalog-arrow { grid-row: 1; grid-column: 3; }
  .catalog-sources { grid-row: 2; grid-column: 2 / -1; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 9px; }
  .catalog-source-label { display: block; }
  .catalog-hint { padding: 8px 10px; font-size: 13px; }
  .catalog-pager, .catalog-footer { font-size: 12px; }
  .catalog-pager div { gap: 1px; }
  .catalog-pager button { min-width: 26px; padding-inline: 5px; }
  .catalog-footer p { flex-basis: 100%; }
  .catalog-modal-head { padding: 12px 17px; }
  .catalog-modal { padding: 17px; }
  .catalog-modal h2 { font-size: 21px; }
}
@media (max-width: 385px) {
  .catalog-hero h1 { font-size: 31px; }
  .catalog-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .catalog-facts { gap: 5px 7px; }
}
</style>
