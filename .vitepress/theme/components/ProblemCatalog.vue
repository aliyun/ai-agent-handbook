<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import catalog from '../../../problems/catalog.json'
import englishCatalog from '../../../problems/catalog-en.json'
import { answers } from '../../../problems/answers.mjs'
import { data as englishTitles } from './problemTitles.data.mjs'
import checks from '../atlas/checks.json'
import { buildAtlas, resolveChecks } from '../atlas/model.mjs'

// Each entry page supplies its own locale and static Markdown heading.
const props = defineProps({ locale: { type: String, default: 'zh-CN' }, variant: { type: String, default: 'guide' } })
const isEnglish = props.locale === 'en'
const useAtlas = props.variant === 'atlas'
const countOf = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`
const text = isEnglish ? {
  lead: 'Open any question for a full answer and a way to verify it.',
  search: 'Search engineering problems',
  searchPlaceholder: 'Search problems or error messages',
  clearSearch: 'Clear search',
  facts: ['engineering problems', 'projects and platforms', 'sources'],
  topics: 'Categories',
  allProblems: 'All problems',
  allTopics: 'All categories',
  projectFilter: 'Filter by project',
  allProjects: 'All projects',
  channelFilter: 'Filter by source',
  allSources: 'All sources',
  sort: 'Sort order',
  byId: 'Question ID',
  recommended: 'Recommended',
  byCount: 'Source count',
  quickSources: 'Quick filters',
  all: 'All',
  clearFilters: 'Clear filters',
  noResults: 'No problems match these filters',
  noResultsHint: 'The project and source filters must match the same reference. Try a different search term or remove a filter.',
  browseAll: count => `Browse all ${count} problems`,
  id: 'ID',
  problem: 'Engineering problem',
  sources: 'Sources',
  source: 'Sources',
  viewAllSources: (id, count) => `View all ${count} sources for ${id}`,
  sourceDetails: id => `View sources for ${id}`,
  pagination: 'Problem pagination',
  previous: 'Previous',
  next: 'Next',
  page: page => `Page ${page}`,
  matches: count => countOf(count, 'problem'),
  total: count => `${countOf(count, 'problem')} total`,
  maintainedBy: 'Maintained by Alibaba Cloud and community contributors',
  methodology: 'Sources and catalog methodology',
  submit: 'Submit an engineering problem',
  methodEyebrow: 'FIELD GUIDE  /  METHODOLOGY',
  close: 'Close',
  methodTitle: 'Where do these questions come from?',
  methodIntro: (date, kinds, count) => `We compiled ${count} sources across ${kinds} material types as of ${date}, removing duplicate links. One source may inform several questions. Each entry states what we reviewed. An archived snapshot does not mean we revisited the original post.`,
  evidenceLabels: 'What the source labels mean',
  evidenceLabelsDescription: 'A “Failure Report” documents the same core failure as the question. A “Related Case” covers only some symptoms, and a “User Question” does not mean the platform confirmed the root cause. “Firsthand Practice” comes from a team’s published white paper case. The handbook distinguishes facts from the original case and its own simulated verification examples. Documentation, research, and postmortems help explain how failures happen or what they affect. A closed issue does not prove the problem was fixed or that it still occurs in the current version.',
  browseBySource: 'Browse by source',
  directoryIntro: 'Source is where a reference was published. Project is the product, repository, or platform it covers. When both filters are set, one reference must satisfy both. Sorting by source count uses the total citations per question, not how often the problem occurs.',
  directoryCounts: (sources, problems) => `${countOf(sources, 'source')} · ${countOf(problems, 'problem')}`,
  coverage: 'What does the evidence cover?',
  githubCoverage: (issues, repos, problems, direct) => `${issues} GitHub issues from ${repos} repositories relate to ${problems} problems. For ${direct} of those problems, at least one GitHub report matches the core symptom. Community references may be questions, background, or suggestions on how to investigate.`,
  communityCoverage: (sources, problems) => `Alibaba Cloud Developer Community, ModelScope Community, Juejin, V2EX, CSDN, and Cnblogs contributed ${sources} sources covering ${problems} problems. Some ModelScope posts were only available as search snippets and are labeled accordingly.`,
  sampleCoverage: (sample, followUp) => `The original selection notes show that we sampled public issues from 10 repositories between November 23 and December 22, 2026, then looked for evidence to fill gaps. This catalog cites ${sample} sampled sources and ${followUp} follow-up references. Some follow-up references are historical reports. These figures are not incident rates, and multiple links may refer to the same incident.`,
  maintenance: 'Recommended update schedule',
  maintenanceSteps: [
    'Weekly: Collect new and reopened issues and original community posts, and check for new white paper case studies. Deduplicate by failure step, trigger, and fix. Trace reposts back to the original.',
    'Every two weeks: Cross-check independent cases and minimal reproductions. If the same troubleshooting steps apply, add evidence; otherwise, create a new question. State what limited evidence can and cannot establish.',
    'Monthly: Check affected versions, reasons for issue closure, broken links, and reader feedback. Use new failures to test the troubleshooting advice.',
  ],
  submitGuidance: 'We do not yet use internal tickets, production logs, or ongoing user follow-ups. When submitting a case, include the version, minimal input, and expected and actual results. Remove personal information and secrets first.',
  submitCase: 'Submit a case',
  problemSources: count => `Sources · ${countOf(count, 'reference')}`,
  problemSourcesIntro: 'These references helped identify or cross-check the problem, but may describe different failures. Original posts reflect their own environments at the time. The handbook editors designed the verification steps.',
  matchingSources: count => `${countOf(count, 'source')} ${count === 1 ? 'matches' : 'match'} the current project and source filters. Matching sources appear first; all references for this problem are still listed.`,
  scope: 'Review scope: ',
  viewMethod: 'About these sources',
  back: 'Back',
  issueState: { open: 'Open at review', closed: 'Closed at review' },
} : {
  lead: '每题都有完整解答和验证方法，点击题目即可阅读。',
  search: '搜索工程问题',
  searchPlaceholder: '搜索问题或报错信息',
  clearSearch: '清空搜索',
  facts: ['道工程题', '个项目与平台', '条来源'],
  topics: '问题分类',
  allProblems: '全部问题',
  allTopics: '全部分类',
  projectFilter: '按项目筛选',
  allProjects: '全部项目',
  channelFilter: '按来源筛选',
  allSources: '全部来源',
  sort: '排序方式',
  byId: '题号升序',
  recommended: '推荐排序',
  byCount: '来源数量',
  quickSources: '常用来源',
  all: '全部',
  clearFilters: '清除筛选',
  noResults: '没有符合这些条件的问题',
  noResultsHint: '项目与来源须对应同一条材料。试试换个搜索词，或减少一个筛选条件。',
  browseAll: count => `查看全部 ${count} 题`,
  id: '编号',
  problem: '工程问题',
  sources: '问题来源',
  source: '来源',
  viewAllSources: (id, count) => `查看 ${id} 的全部 ${count} 条来源`,
  sourceDetails: id => `查看 ${id} 来源详情`,
  pagination: '问题分页',
  previous: '上一页',
  next: '下一页',
  page: page => `第 ${page} 页`,
  matches: count => `${count} 题`,
  total: count => `共 ${count} 题`,
  maintainedBy: '阿里云与社区贡献者共同维护',
  methodology: '问题来源与维护方法',
  submit: '提交工程问题',
  methodEyebrow: 'FIELD GUIDE  /  选题方法',
  close: '关闭',
  methodTitle: '这些问题从哪里来？',
  methodIntro: (date, kinds, count) => `选题资料整理于 ${date}。${kinds} 类材料，按链接去重共 ${count} 条。同一份材料可用于多道题；各条材料分别注明查阅范围。附件快照不代表已回看原帖。`,
  evidenceLabels: '读懂来源标记',
  evidenceLabelsDescription: '「故障报告」描述与本题相同的核心失效环节；「相邻案例」只覆盖部分现象；「用户提问」不代表平台已确认根因。「一手实践」来自团队在白皮书中公开的案例，题目会区分原文事实与手册提供的模拟验证示例。文档、研究和复盘用于理解工程机制或后果。Issue 已关闭不等于问题已修复，也不代表当前版本仍会复现。',
  browseBySource: '按来源浏览',
  directoryIntro: '来源指材料发布在哪里，项目指材料涉及的产品、代码库或平台。组合筛选时，同一条材料须同时满足两个条件。按来源数量排序使用每题引用总数，并非发生频率。',
  directoryCounts: (sources, problems) => `${sources} 条 · ${problems} 题`,
  coverage: '证据覆盖到了哪里？',
  githubCoverage: (issues, repos, problems, direct) => `${issues} 条 GitHub Issues 来自 ${repos} 个仓库，关联 ${problems} 题；其中 ${direct} 题至少有一条 GitHub 报告对应核心症状。社区材料也可能只是问答、背景或方法参考。`,
  communityCoverage: (sources, problems) => `阿里云开发者社区、魔搭社区、掘金、V2EX、CSDN 和博客园提供 ${sources} 条材料，涉及 ${problems} 题。部分魔搭帖仅查阅到索引片段，已在对应材料中标明。`,
  sampleCoverage: (sample, followUp) => `按附件的选题记录，初始样本来自 10 个仓库在 2026 年 11 月 23 日至 12 月 22 日期间的公开 Issue，后续按缺口补查。本页引用了其中 ${sample} 条样本和 ${followUp} 条补查材料。补查包含历史报告；这些数字不是发生率，链接数也不等于独立事故数。`,
  maintenance: '建议怎样滚动更新',
  maintenanceSteps: [
    '每周收集新增、重开的 Issue 和社区原帖，核对白皮书新收录的企业实践。按失效步骤、触发条件和修复方法去重，转帖追溯首发。',
    '每两周用独立案例和最小复现核对。排查路径相同就补证据，不同再立新题，证据有限的风险注明边界。',
    '每月核查受影响版本、关闭原因、失效链接和读者反馈，用新故障回测排查建议。',
  ],
  submitGuidance: '内部工单、生产日志和持续用户回访尚未接入。欢迎提交版本、最小输入、预期和实际结果，请先去除身份信息与密钥。',
  submitCase: '提交案例',
  problemSources: count => `问题来源 · ${count} 条`,
  problemSourcesIntro: '材料用于提炼或复核本题，不一定描述同一故障。原帖只代表当时的环境，验收步骤由手册编辑设计。',
  matchingSources: count => `${count} 条符合当前项目与来源筛选，已排在前面；下方仍显示本题全部材料。`,
  scope: '查阅范围：',
  viewMethod: '查看来源说明',
  back: '返回',
  issueState: { open: '未关闭（核查时）', closed: '已关闭（核查时）' },
}

const { asOf, icons, order, topics, sources, questions } = catalog
const reviewedAsOf = isEnglish
  ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(asOf))
  : asOf
const unique = values => [...new Set(values.filter(Boolean))]
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim()
const byId = (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })
const translations = isEnglish ? englishCatalog : null
const topicName = name => translations?.topics[name] ?? name
const channelName = name => translations?.channels[name] ?? name
const evidenceLabel = label => translations?.labels[label] ?? label
const issueChannel = 'GitHub Issues'
const communityChannels = ['阿里云开发者社区', '魔搭社区', '稀土掘金', 'V2EX', 'CSDN', '博客园']
const preferredChannels = [issueChannel, '白皮书企业实践', ...communityChannels, 'Dify 社区']
const quickChannels = [
  ['', text.all], [issueChannel, 'GitHub'],
  ['阿里云开发者社区', channelName('阿里云开发者社区')], ['魔搭社区', channelName('魔搭社区')],
  ['稀土掘金', isEnglish ? channelName('稀土掘金') : '掘金'], ['V2EX', 'V2EX'],
]
const records = Object.values(sources)
// Display localized project labels without changing the filter value or its counts.
const projectLabels = new Map(Object.entries(translations?.sources ?? {}).flatMap(([key, display]) =>
  display.project ? [[sources[key].project, display.project]] : [],
))
const projectName = name => projectLabels.get(name) ?? name
const projects = unique(records.map(record => record.project)).sort((a, b) => projectName(a).localeCompare(projectName(b), 'en'))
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

function sourceName(source, display) {
  if (source.channel === issueChannel && source.number) {
    const project = source.project === 'Microsoft Agent Framework' ? 'MS Agent Framework' : display.project
    return `${project} #${source.number}`
  }
  if (source.channel === '魔搭社区') return `${isEnglish ? 'ModelScope' : '魔搭'} · ${display.label}`
  if (['CSDN', '稀土掘金', 'V2EX', '博客园', 'Dify 社区'].includes(source.channel)) return `${display.channel} · ${display.label}`
  if (source.channel === '事故复盘') return isEnglish ? `Postmortem · ${display.label}` : `${display.label} 复盘`
  return display.label
}

const aliasTerms = aliases => aliases.flatMap(alias => [alias.id, alias.title, alias.test])
const evidenceTerms = source => [source.label, source.channel, source.project, source.note, source.kind, source.rel]
const atlasStatus = ref('loading')
const atlasHost = ref(null)
const selectedCheck = ref(-1)
let atlas
let updatingFromMap = false

const entries = questions.map(question => {
  const article = answers[question.id]
  const prefix = isEnglish ? '/en/problems/' : '/problems/'
  const answer = article && withBase(`${prefix}${article.slug}.html`)
  const title = (isEnglish && englishTitles[article?.slug]) || question.title
  const translated = translations?.questions[question.id]
  const evidence = question.refs.map(({ key, rel }) => {
    const source = sources[key]
    const display = {
      label: source.label, note: source.note, scope: source.scope, checked: source.checked,
      project: projectName(source.project), ...translations?.sources[key],
      channel: channelName(source.channel), kind: evidenceLabel(source.kind),
      origin: evidenceLabel(source.origin), verification: evidenceLabel(source.verification), rel: evidenceLabel(rel),
    }
    return { ...source, key, rel, display, name: sourceName(source, display), href: sourceHref(source.url) }
  })
  return {
    ...question, title, evidence, answer,
    checkKeys: resolveChecks(question, englishCatalog.questions[question.id], englishTitles[article?.slug]).keys,
    searchable: normalize([
      question.id, question.title, question.topic, question.terms, question.first, question.test,
      article?.checklist, article?.test,
      ...aliasTerms(question.alias),
      ...evidence.flatMap(source => [...evidenceTerms(source), source.repo, source.number]),
      ...(isEnglish ? [
        title, topicName(question.topic), translated?.terms, translated?.first, translated?.test,
        ...aliasTerms(translated?.alias ?? []),
        ...evidence.flatMap(source => evidenceTerms(source.display)),
      ] : []),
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

const interactive = ref(false)
const query = ref('')
const topic = ref('')
const project = ref('')
const channel = ref('')
const sort = ref('id')
const currentPage = ref(1)
const searchInput = ref(null)
const resultTitle = ref(null)
const pageSize = 10
const queryTerms = computed(() => normalize(query.value).split(/\s+/).filter(Boolean))
const anyEvidenceFilter = computed(() => Boolean(project.value || channel.value))
const sameEvidence = source => matchesEvidence(source, project.value, channel.value)
const filtered = computed(() => entries.filter(item =>
  (selectedCheck.value < 0 || item.checkKeys.includes(selectedCheck.value))
  && (!anyEvidenceFilter.value || item.evidence.some(sameEvidence))
  && queryTerms.value.every(term => /^q\d{2}$/.test(term)
    ? byLookupId.get(term.toUpperCase()) === item
    : item.searchable.includes(term) || (useAtlas && item.checkKeys.some(key =>
      checks[key].n.some(name => normalize(name).includes(term))))),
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
  return { item, sources: eligible.slice(0, 2) }
}))
const activeFilters = computed(() => [
  checks[selectedCheck.value]?.n[Number(isEnglish)],
  topicName(topic.value), projectName(project.value), channelName(channel.value),
  query.value.trim() && `“${query.value.trim()}”`,
].filter(Boolean))

function mapFilter(group, check, sourceProject) {
  // The map has already rendered this action. Send back the exact catalog
  // membership without clearing a newly opened detail on the next Vue tick.
  updatingFromMap = true
  try {
    resetFilters(false)
    topic.value = topics[group]?.name ?? ''
    selectedCheck.value = check
    project.value = sourceProject
    return matched.value.map(item => item.id)
  } finally {
    updatingFromMap = false
  }
}

function syncMap() {
  atlas?.sync({
    ids: matched.value.map(item => item.id),
    group: topics.findIndex(t => t.name === topic.value),
    key: selectedCheck.value, project: project.value,
    channel: channel.value, query: query.value.trim(),
  })
}
watch([topic, selectedCheck, project, query, channel], () => {
  if (!updatingFromMap) syncMap()
}, { flush: 'sync' })
watch([query, topic, project, channel, selectedCheck, sort], () => {
  currentPage.value = 1
}, { flush: 'sync' })

function focusResults() {
  resultTitle.value?.focus({ preventScroll: true })
  resultTitle.value?.scrollIntoView({ block: 'start' })
}

function changePage(page) {
  if (page < 1 || page > pageCount.value || page === currentPage.value) return
  currentPage.value = page
  focusResults()
}

function updateQuery(value, clearSeededFilters = false) {
  query.value = value
  const url = new URL(window.location.href)
  if (clearSeededFilters) for (const key of ['domain', 'check', 'product']) url.searchParams.delete(key)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  if (questionFromHash(readHash(url)) || (useAtlas && Object.hasOwn(topicAnchors, readHash(url)))) url.hash = ''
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
  selectedCheck.value = -1
  project.value = ''
  channel.value = ''
  updateQuery('', true)
  if (focusSearch) searchInput.value?.focus()
}

function chooseTopic(name) {
  topic.value = name
  focusResults()
}

const topicAnchors = {
  ...Object.fromEntries(topics.map(({ icon, name }) => [`catalog-${icon}`, name])),
  '工具调用与任务恢复': '任务与工具调用',
  'catalog-regression': '评测与回归',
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
  const domain = url.searchParams.get('domain')
  const check = url.searchParams.get('check')
  const product = url.searchParams.get('product')
  topic.value = topics.find(t => t.name === domain)?.name ??
    (!url.searchParams.has('q') && Object.hasOwn(topicAnchors, hash) ? topicAnchors[hash] : '')
  selectedCheck.value = /^\d+$/.test(check ?? '') && checks[Number(check)] ? Number(check) : -1
  project.value = projects.includes(product) ? product : ''
  channel.value = ''
  query.value = url.searchParams.get('q') ?? hashId
  if (hashId || topic.value || selectedCheck.value >= 0 || project.value) nextTick(focusResults)
}

const drawer = ref(null)
const closeButton = ref(null)
const drawerItem = ref(null)
const isMethod = ref(false)
let opener = null
let focusAfterClose = null
const drawerEvidence = computed(() => (drawerItem.value?.evidence ?? []).slice().sort((a, b) => Number(sameEvidence(b)) - Number(sameEvidence(a))))
const drawerMatchedCount = computed(() => drawerEvidence.value.filter(sameEvidence).length)

function openRules(event) {
  if (!atlas) return openDrawer(event)
  if (drawer.value?.open) {
    focusAfterClose = () => atlas?.openMethod()
    closeDrawer()
  } else {
    atlas?.openMethod()
  }
}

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
  const { channel, kind, project, origin } = source.display
  return unique([channel, kind, project, source.date, text.issueState[source.state], origin]).join(' · ')
}

function focusCatalogSearch(event) {
  if (event.defaultPrevented || event.isComposing || drawer.value?.open || atlas?.isOverlayOpen() || event.target === atlasHost.value) return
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

onMounted(async () => {
  applyLocation()
  // Do not accept input until the static page has its client event handlers.
  interactive.value = true
  window.addEventListener('hashchange', applyLocation)
  window.addEventListener('popstate', applyLocation)
  window.addEventListener('keydown', focusCatalogSearch, true)
  if (!useAtlas) return
  const host = atlasHost.value
  try {
    const { mountAtlas } = await import('../atlas/mount.mjs')
    if (!host.isConnected) return
    const atlasData = buildAtlas(catalog, englishCatalog, answers, englishTitles)
    atlas = mountAtlas(host, atlasData, isEnglish, withBase('/'), mapFilter)
    syncMap()
    atlasStatus.value = 'ready'
  } catch (error) {
    if (!host.isConnected) return
    atlas?.destroy()
    atlas = undefined
    host.shadowRoot?.replaceChildren()
    atlasStatus.value = 'unavailable'
    console.warn('Could not load the problem atlas', error)
  }
})
onBeforeUnmount(() => {
  atlas?.destroy()
  window.removeEventListener('hashchange', applyLocation)
  window.removeEventListener('popstate', applyLocation)
  window.removeEventListener('keydown', focusCatalogSearch, true)
})
</script>

<template>
<main id="home" class="problem-catalog" :class="{ 'catalog-en': isEnglish, 'catalog-with-atlas': useAtlas }">
  <section class="catalog-hero" aria-labelledby="catalog-title">
    <div class="catalog-intro">
      <div v-if="!useAtlas" class="catalog-eyebrow"><span>AI AGENT HANDBOOK</span><span class="catalog-divider" aria-hidden="true"></span><span>FIELD GUIDE</span></div>
      <span :id="isEnglish ? 'agent-engineering-problems' : 'agent-工程问题库'" class="catalog-anchor"></span>
      <slot name="title" />
      <p v-if="!useAtlas" class="catalog-lead">{{ text.lead }}</p>
      <div v-if="!useAtlas" class="catalog-search" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.search" /></svg>
        <input id="query" ref="searchInput" :disabled="!interactive" v-model="query" @input="handleSearchInput" type="search" autocomplete="off" :aria-label="text.search" aria-keyshortcuts="/ Control+K Meta+K" :placeholder="text.searchPlaceholder">
        <button v-if="query" class="catalog-clear" type="button" :disabled="!interactive" :aria-label="text.clearSearch" @click="clearSearch">×</button>
        <kbd v-else aria-hidden="true">/</kbd>
      </div>
      <div class="catalog-facts">
        <span><strong>{{ entries.length }}</strong> {{ useAtlas ? '道工程难题' : text.facts[0] }}</span><i aria-hidden="true"></i>
        <template v-if="useAtlas"><span><strong>{{ topics.length }}</strong> 个领域</span><i aria-hidden="true"></i></template>
        <span><strong>{{ projects.length }}</strong> {{ text.facts[1] }}</span><i aria-hidden="true"></i>
        <span><strong>{{ records.length }}</strong> {{ text.facts[2] }}</span>
      </div>
    </div>
    <div v-if="useAtlas" class="catalog-tools">
      <div class="catalog-search" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.search" /></svg>
        <input id="query" ref="searchInput" :disabled="!interactive" v-model="query" @input="handleSearchInput" type="search" autocomplete="off" :aria-label="text.search" aria-keyshortcuts="/ Control+K Meta+K" :placeholder="text.searchPlaceholder">
        <button v-if="query" class="catalog-clear" type="button" :disabled="!interactive" :aria-label="text.clearSearch" @click="clearSearch">×</button>
        <kbd v-else aria-hidden="true">/</kbd>
      </div>
      <button class="catalog-rules" type="button" :disabled="!interactive" aria-haspopup="dialog" @click="openRules">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/></svg>
        选题规则与数据来源
      </button>
    </div>
    <img v-if="!useAtlas" class="catalog-plate" :src="withBase('/problem-field-guide.svg')" width="440" height="258" alt="">
  </section>

  <div v-if="useAtlas" ref="atlasHost" class="catalog-atlas"></div>
  <p v-if="useAtlas && atlasStatus === 'unavailable'" class="catalog-atlas-fallback">分布图暂时无法加载，仍可搜索和浏览下方题目。</p>
  <noscript v-if="useAtlas">
    <details class="catalog-atlas-fallback">
      <summary>浏览全部 {{ entries.length }} 道题（无需 JavaScript）</summary>
      <ul><li v-for="entry in entries" :key="entry.id"><a :href="entry.answer">{{ entry.id }} · {{ entry.title }}</a></li></ul>
    </details>
  </noscript>

  <div class="catalog-grid">
    <aside class="catalog-topics" :aria-label="text.topics">
      <h2>{{ text.topics }}</h2>
      <div class="catalog-topic-list">
        <button v-for="item in allTopics" :key="item.name" type="button" :disabled="!interactive" :aria-pressed="topic === item.name" @click="chooseTopic(item.name)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>
          {{ topicName(item.name) || text.allProblems }} <small aria-hidden="true">{{ topicCounts.get(item.name) ?? 0 }}</small>
        </button>
      </div>
    </aside>
    <section class="catalog-results" aria-labelledby="catalog-category">
      <span v-for="(_, anchor) in topicAnchors" :id="anchor" :key="anchor" class="catalog-anchor"></span>
      <span id="q01-·-退款请求超时-agent-能再发一次吗" class="catalog-anchor"></span>
      <div class="catalog-bar">
        <div class="catalog-heading">
          <h2 id="catalog-category" ref="resultTitle" tabindex="-1">{{ topicName(topic) || text.allProblems }}</h2>
          <span role="status">{{ text.matches(matched.length) }}</span>
        </div>
        <div class="catalog-filters">
          <label class="catalog-pick catalog-pick-mobile">
            <select :disabled="!interactive" id="cat" v-model="topic" :aria-label="text.topics">
              <option v-for="item in allTopics" :key="item.name" :value="item.name">{{ topicName(item.name) || text.allTopics }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick" :class="{ 'is-active': project }">
            <select :disabled="!interactive" id="project" v-model="project" :aria-label="text.projectFilter">
              <option value="">{{ text.allProjects }}</option>
              <option v-for="name in projects" :key="name" :value="name">{{ projectName(name) }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick" :class="{ 'is-active': channel }">
            <select :disabled="!interactive" id="channel" v-model="channel" :aria-label="text.channelFilter">
              <option value="">{{ text.allSources }}</option>
              <option v-for="name in channels" :key="name" :value="name">{{ channelName(name) }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
          <label class="catalog-pick">
            <select :disabled="!interactive" id="order" v-model="sort" :aria-label="text.sort">
              <option value="id">{{ text.byId }}</option>
              <option value="rec">{{ text.recommended }}</option>
              <option value="count">{{ text.byCount }}</option>
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
          </label>
        </div>
      </div>
      <div class="catalog-shortcuts" role="group" :aria-label="text.quickSources">
        <span aria-hidden="true">{{ text.quickSources }}</span>
        <button v-for="[name, label] in quickChannels" :key="name" type="button" :disabled="!interactive" :aria-pressed="channel === name" @click="channel = name">{{ label }}</button>
      </div>
      <div v-if="activeFilters.length" class="catalog-selection">
        <span>{{ activeFilters.join(' · ') }}</span>
        <button type="button" :disabled="!interactive" @click="resetFilters()">{{ text.clearFilters }} <span aria-hidden="true">×</span></button>
      </div>
      <div v-if="!matched.length" class="catalog-empty">
        <p><strong>{{ text.noResults }}</strong></p>
        <p>{{ text.noResultsHint }}</p>
        <button type="button" :disabled="!interactive" @click="resetFilters()">{{ text.browseAll(entries.length) }}</button>
      </div>
      <div v-else class="catalog-titles">
        <span>{{ text.id }}</span><span>{{ text.problem }}</span>
        <span>{{ text.sources }}</span>
      </div>
      <ul v-if="matched.length" class="catalog-list" role="list">
        <li v-for="{ item, sources: shown } in visibleRows" :key="item.id" :id="item.id" class="catalog-entry">
          <span class="catalog-id">{{ item.id }}</span>
          <div class="catalog-body">
            <a class="catalog-question" :href="item.answer">{{ item.title }}</a>
            <div class="catalog-meta">{{ topicName(item.topic) }}</div>
          </div>
          <div class="catalog-sources">
            <span class="catalog-source-label">{{ text.source }}</span>
            <div v-for="(source, index) in shown" :key="source.key" class="catalog-source-line">
              <a v-if="source.href" :href="source.href" target="_blank" rel="noopener noreferrer" :title="`${source.display.rel} · ${source.display.note}`">{{ source.name }} <span class="catalog-external" aria-hidden="true">↗</span></a>
              <span v-else>{{ source.name }}</span>
              <small v-if="['仅索引片段', '原帖未核'].includes(source.verification)">{{ source.display.verification }}</small>
              <button v-if="index === shown.length - 1 && item.evidence.length > shown.length" class="catalog-more" type="button" :disabled="!interactive" :aria-label="text.viewAllSources(item.id, item.evidence.length)" aria-haspopup="dialog" @click="openDrawer($event, item)">+{{ item.evidence.length - shown.length }}</button>
            </div>
          </div>
          <button class="catalog-arrow" type="button" :disabled="!interactive" :aria-label="text.sourceDetails(item.id)" aria-haspopup="dialog" @click="openDrawer($event, item)"><span aria-hidden="true">›</span></button>
        </li>
      </ul>
      <nav v-if="pageCount" class="catalog-pager" :aria-label="text.pagination">
        <span>{{ text.total(matched.length) }}</span>
        <div>
          <button type="button" :disabled="!interactive || currentPage === 1" @click="changePage(currentPage - 1)">{{ text.previous }}</button>
          <button v-for="page in pageCount" :key="page" type="button" :disabled="!interactive" :aria-label="text.page(page)" :aria-current="page === currentPage ? 'page' : undefined" @click="changePage(page)">{{ page }}</button>
          <button type="button" :disabled="!interactive || currentPage === pageCount" @click="changePage(currentPage + 1)">{{ text.next }}</button>
        </div>
      </nav>
    </section>
  </div>

  <footer class="catalog-footer">
    <p>AI Agent Handbook <span aria-hidden="true">·</span> {{ text.maintainedBy }}</p>
    <button v-if="!useAtlas" type="button" :disabled="!interactive" aria-haspopup="dialog" @click="openRules">{{ text.methodology }} <span aria-hidden="true">↗</span></button>
    <a :href="submitHref" target="_blank" rel="noopener noreferrer">{{ text.submit }} <span aria-hidden="true">↗</span></a>
  </footer>

  <dialog ref="drawer" class="catalog-drawer" aria-labelledby="catalog-dialog-title" @close="onDrawerClose" @click="clickBackdrop">
    <div class="catalog-modal-head">
      <span class="catalog-eyebrow">{{ isMethod ? text.methodEyebrow : `${drawerItem?.id ?? ''}  /  ${topicName(drawerItem?.topic ?? '')}` }}</span>
      <button ref="closeButton" class="catalog-close" type="button" :disabled="!interactive" :aria-label="text.close" @click="closeDrawer">×</button>
    </div>
    <div v-if="isMethod" class="catalog-modal">
      <h2 id="catalog-dialog-title">{{ text.methodTitle }}</h2>
      <p>{{ text.methodIntro(reviewedAsOf, materialKinds, records.length) }}</p>
      <div class="catalog-explanation">
        <strong>{{ text.evidenceLabels }}</strong>
        <p>{{ text.evidenceLabelsDescription }}</p>
      </div>
      <h3>{{ text.browseBySource }}</h3>
      <p>{{ text.directoryIntro }}</p>
      <div class="catalog-source-directory">
        <button v-for="entry in coverage" :key="entry.name" type="button" :disabled="!interactive" @click="browseChannel(entry.name)">{{ channelName(entry.name) }} <small>{{ text.directoryCounts(entry.sources, entry.questions) }}</small></button>
      </div>
      <h3>{{ text.coverage }}</h3>
      <p>{{ text.githubCoverage(github.length, githubRepos, githubQuestions, directGithubQuestions) }}</p>
      <p>{{ text.communityCoverage(communitySources, communityQuestions) }}</p>
      <p>{{ text.sampleCoverage(sampleSources, records.length - sampleSources) }}</p>
      <h3>{{ text.maintenance }}</h3>
      <ol>
        <li v-for="step in text.maintenanceSteps" :key="step">{{ step }}</li>
      </ol>
      <p>{{ text.submitGuidance }}</p>
      <div class="catalog-drawer-actions"><a class="catalog-outline" :href="submitHref" target="_blank" rel="noopener noreferrer">{{ text.submitCase }} <span aria-hidden="true">↗</span></a></div>
    </div>
    <div v-else-if="drawerItem" class="catalog-modal">

      <h2 id="catalog-dialog-title">{{ drawerItem.title }}</h2>
      <h3>{{ text.problemSources(drawerEvidence.length) }}</h3>
      <p>{{ text.problemSourcesIntro }}</p>
      <p v-if="anyEvidenceFilter">{{ text.matchingSources(drawerMatchedCount) }}</p>
      <ul class="catalog-evidence" role="list">
        <li v-for="source in drawerEvidence" :key="source.key" class="catalog-ref">
          <h4>
            <a v-if="source.href" :href="source.href" target="_blank" rel="noopener noreferrer">{{ source.name }} <span class="catalog-external" aria-hidden="true">↗</span></a>
            <span v-else>{{ source.name }}</span>
            <span class="catalog-badge" :class="{ 'catalog-gold': indirectRelations.includes(source.rel) }">{{ source.display.rel }}</span>
          </h4>
          <p>{{ source.display.note }}</p>
          <small>{{ sourceMetadata(source) }} · {{ source.display.verification }}<template v-if="source.display.checked"> {{ source.display.checked }}</template></small>
          <small v-if="source.display.scope">{{ text.scope }}{{ source.display.scope }}</small>
        </li>
      </ul>
      <div class="catalog-drawer-actions">
        <button type="button" :disabled="!interactive" class="catalog-outline" @click="openRules">{{ text.viewMethod }}</button>
        <button type="button" :disabled="!interactive" @click="closeDrawer">{{ text.back }}</button>
      </div>
    </div>
  </dialog>
</main>
</template>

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
.catalog-hero, .catalog-results, .catalog-entry, .catalog-heading h2, .catalog-anchor, .catalog-hero :deep(h1) { scroll-margin-top: calc(var(--vp-nav-height) + 16px); }
.catalog-anchor { display: block; }
.catalog-hero { display: grid; grid-template-columns: 1.5fr 1fr; align-items: center; gap: 30px; padding: 37px 0 32px; border-bottom: 1px solid var(--guide-line); }
.catalog-intro { min-width: 0; }
.catalog-eyebrow { display: flex; align-items: center; gap: 12px; color: var(--guide-green); font: 650 11px/1.5 var(--vp-font-family-mono); letter-spacing: 1.65px; }
.catalog-divider { width: 38px; height: 1px; background: currentColor; opacity: .65; }
.catalog-hero :deep(h1) { margin: 9px 0 8px; font-size: clamp(40px, 3.8vw, 54px); line-height: 1.27; letter-spacing: -1.5px; font-weight: 700; }
.catalog-hero :deep(.header-anchor) { display: none; }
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
.catalog-grid { display: grid; grid-template-columns: 218px minmax(0, 1fr); gap: 37px; margin: 31px 0 65px; }
.catalog-topics { border-right: 1px solid var(--guide-line); padding-right: 20px; }
.catalog-topics h2 { margin: 5px 0 15px; font-size: 14px; font-weight: 650; }
.catalog-topic-list { display: grid; gap: 3px; }
.catalog-topic-list button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border-radius: 6px; text-align: left; font-size: 14px; color: var(--guide-dim); }
.catalog-topic-list small { margin-left: auto; font: 13px var(--vp-font-family-mono); }
.catalog-topic-list button:hover { background: var(--guide-tone); }
.catalog-topic-list [aria-pressed='true'], .catalog-shortcuts [aria-pressed='true'] { background: var(--guide-tint); color: var(--guide-green); font-weight: 650; }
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
.catalog-selection button:hover { text-decoration: underline; text-underline-offset: 4px; }
.catalog-titles, .catalog-entry { display: grid; grid-template-columns: 51px minmax(0, 1fr) minmax(190px, 29%) 24px; align-items: center; gap: 12px; padding: 0 10px; }
.catalog-titles { padding-block: 8px; border-top: 1px solid var(--guide-line); border-radius: 5px 5px 0 0; background: var(--guide-tone); color: var(--guide-dim); font-size: 12px; font-weight: 570; }
.catalog-entry { padding-block: 17px; border-bottom: 1px solid var(--guide-line); }
.catalog-entry:hover { background: var(--guide-surface); }
.catalog-id { align-self: start; padding-top: 4px; color: var(--guide-green); font: 500 15px var(--vp-font-family-mono); }
.catalog-question { display: block; width: fit-content; text-align: left; font-weight: 600; font-size: 16px; line-height: 1.55; }
.catalog-question:hover { text-decoration: underline; text-underline-offset: 4px; }
.catalog-meta { margin-top: 6px; color: var(--guide-dim); font-size: 12.5px; line-height: 1.65; }
.catalog-badge { display: inline-block; padding: 2px 7px; border-radius: 4px; background: var(--guide-tint); color: var(--guide-green); font-size: 11.5px; line-height: 1.6; white-space: nowrap; }
.catalog-gold { background: var(--guide-sand); color: var(--guide-gold); }
.catalog-sources { display: grid; gap: 5px; color: var(--guide-dim); font-size: 12.5px; line-height: 1.45; }
.catalog-source-label { display: none; font-size: 11px; }
.catalog-source-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
.catalog-source-line a { color: var(--guide-green); overflow-wrap: anywhere; }
.catalog-external { font-size: 12px; opacity: .8; }
.catalog-more { padding: 0 6px; border: 1px solid var(--guide-line); border-radius: 5px; color: var(--guide-dim); font: 12px/19px var(--vp-font-family-mono); }
.catalog-arrow { align-self: start; color: var(--guide-dim); font-size: 22px; line-height: 25px; }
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
  .catalog-hero :deep(h1) { margin: 8px 0 12px; font-size: 34px; letter-spacing: -.9px; }
  .catalog-en .catalog-hero :deep(h1) { max-width: 66%; }
  .catalog-lead { max-width: 63%; font-size: 13px; line-height: 1.65; }
  .catalog-plate { position: absolute; top: 16%; right: 0; width: 35%; max-width: 160px; pointer-events: none; }
  .catalog-en .catalog-plate { width: 32%; }
  .catalog-search { max-width: none; margin-top: 19px; height: 44px; padding: 0 10px; gap: 8px; }
  .catalog-search input { font-size: 16px; }
  .catalog-search input::placeholder { font-size: 14px; }
  .catalog-facts { gap: 5px 9px; font-size: 12px; }
  .catalog-facts strong { font-size: 13px; }
  .catalog-search kbd, .catalog-titles { display: none; }
  .catalog-bar { display: block; }
  .catalog-filters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 10px; }
  .catalog-en .catalog-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
  .catalog-meta { font-size: 12px; }
  .catalog-arrow { grid-row: 1; grid-column: 3; }
  .catalog-sources { grid-row: 2; grid-column: 2 / -1; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 9px; }
  .catalog-source-label { display: block; }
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

.catalog-with-atlas { width: min(1440px, 92%); }
.catalog-with-atlas .catalog-hero { grid-template-columns: 1fr auto; gap: 20px; padding: 30px 0 24px; border: none; }
.catalog-with-atlas .catalog-hero :deep(h1) { margin: 0 0 8px; font-size: clamp(32px, 2.8vw, 44px); }
.catalog-with-atlas .catalog-facts i { height: 3px; width: 3px; border-radius: 50%; background: var(--guide-dim); }
.catalog-tools { display: flex; gap: 16px; align-items: center; }
.catalog-rules { display: inline-flex; color: var(--guide-green); font-weight: 600; align-items: center; gap: 6px; font-size: 14px; white-space: nowrap; }
.catalog-rules:hover { text-decoration: underline; text-underline-offset: 4px; }
.catalog-tools .catalog-search { margin: 0; height: 44px; width: clamp(270px, 25vw, 415px); background: var(--guide-tone); border-color: var(--guide-line); }
.catalog-atlas-fallback { border: 1px solid var(--guide-line); border-radius: 8px; padding: 12px 16px; }
.catalog-atlas-fallback a { color: var(--guide-green); text-decoration: underline; }
@media (max-width: 1150px) {
  .catalog-tools { flex-direction: column; align-items: flex-end; gap: 6px; }
}
@media (max-width: 810px) {
  .catalog-with-atlas .catalog-hero { display: block; padding: 18px 0 16px; }
  .catalog-tools { flex-direction: row; gap: 12px; margin-top: 14px; }
  .catalog-tools .catalog-search { flex: 1; min-width: 0; height: 40px; }
  .catalog-rules { min-height: 40px; font-size: 13px; }
  .catalog-with-atlas .catalog-hero :deep(h1) { font-size: clamp(24px, 6.8vw, 32px); margin: 0; }
  .catalog-with-atlas .catalog-facts { margin-top: 7px; line-height: 1.45; }
}
@media (max-width: 550px) {
  .catalog-rules svg { display: none; }
  .catalog-tools { gap: 8px; }
  .catalog-with-atlas .catalog-facts { gap: 4px 6px; }
}
</style>
