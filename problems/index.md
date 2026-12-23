---
description: 按主题浏览 50 个 Agent 工程问题，查找已发布的解答、相关章节和在线工程实验。
layout: page
sidebar: false
pageClass: problem-field-guide
title: Agent 工程问题库
---

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { answers } from './answers.mjs'
import { triage } from './triage.mjs'

const chapters = {
  '04': '/build/chapter-04.html',
  '05': '/build/chapter-05.html',
  '06': '/build/chapter-06.html',
  '08': '/run/chapter-08.html',
  '09': '/run/chapter-09/overview.html',
  10: '/run/chapter-10/overview.html',
  11: '/run/chapter-11.html',
  12: '/run/chapter-12.html',
  13: '/governance/chapter-13.html',
  14: '/governance/chapter-14.html',
  16: '/governance/chapter-16.html',
  17: '/optimization/chapter-17/overview.html',
  21: '/optimization/chapter-21.html',
  22: '/optimization/chapter-22.html',
  23: '/optimization/chapter-23.html',
}

// Keep IDs explicit so regrouping or insertion does not change published references.
const groups = [
  { id: 'tools', label: '任务与工具调用', entries: [
    ['Q01', '退款请求超时，能再发一次吗？', '04'],
    ['Q02', '为什么 Agent 反复执行同一步却没有进展？', '04'],
    ['Q03', '工具返回成功，怎样确认业务真的完成？', '06'],
    ['Q04', '工具缺少必填参数，应该追问还是中止？', '06'],
    ['Q05', '哪些失败值得重试，哪些应立即停止？', '04'],
  ] },
  { id: 'recovery', label: '长任务与恢复', entries: [
    ['Q06', '任务中断后，怎样接着执行且不重复发布报告？', '10'],
    ['Q07', '哪些状态应写入持久存储？', '08'],
    ['Q08', '进程重启后怎样沿用原任务的剩余时间？', '10'],
    ['Q09', '用户取消了任务，已经在执行的步骤怎么办？', '10'],
    ['Q10', '同一条任务消息到达两次，如何避免重复处理？', '12'],
  ] },
  { id: 'memory', label: '上下文与记忆', entries: [
    ['Q11', '用户只改这一次地址，怎样避免污染长期记忆？', '05'],
    ['Q12', '旧偏好与新指令冲突时，怎样判断哪条有效？', '08'],
    ['Q13', '为什么给了更多上下文却漏掉关键约束？', '05'],
    ['Q14', '如何在检索时隔离不同客户的记忆？', '08'],
    ['Q15', '压缩历史消息后，怎样检查重要信息有没有丢失？', '05'],
  ] },
  { id: 'multi-agent', label: '多 Agent 协作', entries: [
    ['Q16', '多个 Agent 交接时为什么会漏掉原始要求？', '11'],
    ['Q17', '哪些任务交给单个 Agent 更合适？', '11'],
    ['Q18', '两个 Agent 输出相反结论，谁来裁决？', '11'],
    ['Q19', '下游读到了旧版本产物，如何识别？', '11'],
    ['Q20', '多个子任务互相等待，如何定位阻塞点？', '12'],
  ] },
  { id: 'permissions', label: '安全与权限', entries: [
    ['Q21', '需要人工批准的操作，怎样保证执行内容与批准内容一致？', '14'],
    ['Q22', '工具权限是否超过当前任务所需？', '14'],
    ['Q23', '用户撤销授权后，排队中的任务怎么办？', '14'],
    ['Q24', '外部文档中的指令应该如何与任务指令隔离？', '14'],
    ['Q25', '多个 Agent 共用工具时，怎样区分各自动作的责任人？', '14'],
  ] },
  { id: 'diagnostics', label: '可观测与诊断', entries: [
    ['Q26', '一次请求跨多个 Agent，如何串起完整轨迹？', '13'],
    ['Q27', '如何区分模型慢、工具慢和排队慢？', '13'],
    ['Q28', '工具查到了正确数据，为什么最终回答仍然错？', '13'],
    ['Q29', '怎样定位一次异常的 Token 消耗？', '13'],
    ['Q30', '如何在不记录敏感原文的情况下保留排障证据？', '13'],
  ] },
  { id: 'performance', label: '成本与性能', entries: [
    ['Q31', '便宜模型引入返工后，每个成功任务还省钱吗？', '17'],
    ['Q32', '主模型异常时，哪些任务可以降级？', '09'],
    ['Q33', '按步骤切换模型，怎样验证路由判断是否可靠？', '09'],
    ['Q34', '批量推理漏了一条工单，需要整批重跑吗？', '17'],
    ['Q35', '比较两个模型时，如何同时约束效果、成本与延迟？', '17'],
  ] },
  { id: 'evaluation', label: '评测与数据集', entries: [
    ['Q36', '如何从线上工单选出第一批评测样本？', '21'],
    ['Q37', '评测集里的标准答案出错了，如何发现？', '21'],
    ['Q38', '如何识别 Agent 猜对答案却用错证据？', '16'],
    ['Q39', '怎样防止用于优化的样本混进最终测试集？', '21'],
    ['Q40', '自动评分与人工判断冲突时，如何复核？', '16'],
  ] },
  { id: 'regression', label: '失败分析与回归', entries: [
    ['Q41', '一条线上失败轨迹，怎样变成可重复的回归用例？', '22'],
    ['Q42', '如何区分偶发失败和稳定缺陷？', '22'],
    ['Q43', '多个问题同时出现，应该优先修哪一个？', '22'],
    ['Q44', '修正提示词后，如何确认旧问题没有复发？', '22'],
    ['Q45', '评测环境发生变化，如何判断旧用例仍有效？', '22'],
  ] },
  { id: 'evolution', label: 'Agent 自进化', entries: [
    ['Q46', '如何证明新的 Skill 真的被调用了？', '23'],
    ['Q47', '总体成功率上涨，但关键场景退化，应该发布吗？', '23'],
    ['Q48', '同等预算下，反馈迭代比独立尝试更有效吗？', '23'],
    ['Q49', '经验库越来越大，如何判断哪些经验该停用？', '23'],
    ['Q50', '线上效果下降，应该回退哪个版本的配置或经验？', '23'],
  ] },
]

const icons = {
  search: 'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  all: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  tools: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  recovery: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  memory: 'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
  'multi-agent': 'M9 3h6v5H9zM2 16h7v5H2zM15 16h7v5h-7zM12 8v4m-7 4v-4h14v4',
  permissions: 'M12 2l9 4v5q-1 8-9 11-8-3-9-11V6zM8 11l3 3 5-5',
  diagnostics: 'M2 12h5l3-9 4 18 3-9h5',
  performance: 'M4 3v17h17M8 15l5-6 4 3 5-7',
  evaluation: 'M9 5h12M9 12h12M9 19h12M2 5l1.5 1.5L6 3M2 12l1.5 1.5L6 10M2 19l1.5 1.5L6 17',
  regression: 'M4 3h16v18H4zM8 8h8M8 12h4M8 16h7',
  evolution: 'M11 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9M20 2v6m-3-3h6',
  challenge: 'M9 3h6M10 3v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  down: 'm6 9 6 6 6-6',
}
const entries = groups.flatMap(group => group.entries.map(([id, title, chapter]) => {
  const [keywords, hint] = triage[id]
  const article = answers[id]
  const answer = article && `/problems/${article.slug}.html`
  const terms = [id, title, group.label, keywords, hint, article?.checklist, article?.test]
  return {
    id, title, chapter, topic: group.id, label: group.label, hint, answer,
    checklist: answer && `${answer}#${article.checklist}`,
    regression: answer && `${answer}#${article.test}`,
    challenge: article?.challenge && `/challenges/${article.challenge}/`,
    searchable: terms.join(' ').normalize('NFKC').toLowerCase(),
  }
}))
const topics = [{ id: '', label: '全部问题', count: entries.length },
  ...groups.map(({ id, label, entries }) => ({ id, label, count: entries.length }))]
const query = ref('')
const topic = ref('')
const resource = ref('')
const expanded = ref(null)
const currentPage = ref(1)
const searchInput = ref(null)
const resultTitle = ref(null)
const shortcut = ref('⌘ K')
const pageSize = 10
const category = computed(() => topics.find(item => item.id === topic.value).label)
const matches = computed(() => {
  const terms = query.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean)
  return entries.filter(item => {
    return (!topic.value || item.topic === topic.value) && (!resource.value || item[resource.value]) &&
      terms.every(term => item.searchable.includes(term))
  })
})
const pageCount = computed(() => Math.ceil(matches.value.length / pageSize))
const visibleEntries = computed(() => matches.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize))
watch([query, topic, resource], () => { currentPage.value = 1 }, { flush: 'sync' })
watch([query, topic, resource, currentPage], () => { expanded.value = null })
function changePage(page) {
  currentPage.value = page
  resultTitle.value?.focus({ preventScroll: true })
  resultTitle.value?.scrollIntoView({ block: 'start' })
}
function resetFilters() {
  query.value = ''
  topic.value = ''
  resource.value = ''
  searchInput.value?.focus()
}
function focusCatalogSearch(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    event.stopImmediatePropagation()
    searchInput.value?.focus()
  }
}
onMounted(() => {
  shortcut.value = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
  window.addEventListener('keydown', focusCatalogSearch, true)
})
onUnmounted(() => window.removeEventListener('keydown', focusCatalogSearch, true))
</script>

<main class="problem-catalog">
  <section class="catalog-hero" aria-labelledby="catalog-title">
    <div class="catalog-intro">
      <p class="catalog-eyebrow"><span>AI AGENT HANDBOOK</span><span class="catalog-divider" aria-hidden="true"></span><span class="catalog-field">FIELD GUIDE</span></p>
      <h1 id="catalog-title">工程问题库</h1>
      <p class="catalog-lead">展开「先查什么」快速排查，或按资源筛选：{{ Object.keys(answers).length }} 篇完整解答、回归测试、检查清单和在线工程实验。</p>
      <label class="catalog-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.search" /></svg>
        <input ref="searchInput" v-model="query" type="search" aria-label="搜索工程问题" aria-keyshortcuts="Control+K Meta+K" placeholder="搜退款超时、记忆冲突或题号">
        <kbd aria-hidden="true">{{ shortcut }}</kbd>
      </label>
    </div>
    <img class="catalog-plate" :src="withBase('/problem-field-guide.svg')" width="440" height="258" alt="">
  </section>
  <div class="catalog-grid">
    <aside class="catalog-topics" aria-label="问题分类">
      <h2>问题分类</h2>
      <div class="catalog-topic-list">
        <button v-for="item in topics" :key="item.id" type="button" :aria-pressed="topic === item.id" @click="topic = item.id">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.id || 'all']" /></svg>
          {{ item.label }} <small aria-hidden="true">{{ item.count }}</small>
        </button>
      </div>
    </aside>
    <section class="catalog-results" aria-labelledby="catalog-category">
      <div class="catalog-bar">
        <h2 ref="resultTitle" tabindex="-1" id="catalog-category">{{ category }}</h2>
        <span role="status">{{ matches.length }} 个问题</span>
        <label class="catalog-resource-filter">
          <select v-model="resource" aria-label="筛选资源">
            <option value="">全部资源</option>
            <option value="answer">完整解答</option>
            <option value="challenge">在线工程实验</option>
            <option value="regression">回归测试</option>
            <option value="checklist">检查清单</option>
          </select>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
        </label>
      </div>
      <div v-if="!matches.length" class="catalog-empty">
        <p>没有匹配的问题。试试其他编号或关键词，或放宽筛选条件。</p>
        <button type="button" @click="resetFilters">清除筛选</button>
      </div>
      <ul v-else class="catalog-list" role="list">
        <li v-for="item in visibleEntries" :key="item.id" class="catalog-entry" :class="{ 'is-published': item.answer }">
          <span class="catalog-id">{{ item.id }}</span>
          <div class="catalog-body">
            <a class="catalog-question" :href="withBase(item.answer || chapters[item.chapter])" :aria-describedby="item.answer ? undefined : `related-${item.id}`">{{ item.title }}</a>
            <div class="catalog-meta">
              <span>{{ item.label }}</span>
              <button type="button" :aria-expanded="expanded === item.id" :aria-controls="`hint-${item.id}`" @click="expanded = expanded === item.id ? null : item.id">
                先查什么<svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.down" /></svg>
              </button>
              <a v-if="item.challenge" :href="withBase(item.challenge)"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.challenge" /></svg>在线工程实验</a>
              <a v-if="item.regression" :href="withBase(item.regression)">回归测试</a>
              <a v-if="item.checklist" :href="withBase(item.checklist)"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.evaluation" /></svg>检查清单</a>
            </div>
            <p v-show="expanded === item.id" :id="`hint-${item.id}`" class="catalog-hint">{{ item.hint }}</p>
          </div>
          <span v-if="item.answer" class="catalog-resource">完整解答</span>
          <span v-else class="catalog-resource" :id="`related-${item.id}`"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.book" /></svg><span class="catalog-sr-only">相关章节：</span>第 {{ item.chapter }} 章</span>
        </li>
      </ul>
      <nav v-if="pageCount > 1" class="catalog-pager" aria-label="问题分页">
        <button v-for="page in pageCount" :key="page" type="button" :aria-label="`第 ${page} 页`" :aria-current="page === currentPage ? 'page' : undefined" @click="changePage(page)">{{ page }}</button>
      </nav>
    </section>
  </div>
</main>
<footer class="catalog-footer">AI Agent Handbook <span aria-hidden="true">·</span> <a href="https://github.com/aliyun/ai-agent-handbook">阿里云与社区贡献者共同维护</a></footer>

<style scoped>
.problem-catalog { max-width: 1200px; margin: auto; padding: 0 40px; font: 16px/1.65 var(--vp-font-family-base); }
.problem-catalog svg { width: 1.1em; height: 1.1em; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.problem-catalog :is(button, a, select):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.catalog-hero { display: grid; grid-template-columns: 1.4fr 1fr; gap: 36px; align-items: center; padding: 43px 0 38px; border-bottom: 1px solid var(--field-guide-line); }
.catalog-intro { min-width: 0; }
.catalog-eyebrow { display: flex; align-items: center; gap: 12px; color: var(--vp-c-brand-1); font: 600 12px/1.6 var(--vp-font-family-base); letter-spacing: 2px; }
.catalog-divider { width: 28px; height: 1px; background: currentColor; opacity: .65; }
.catalog-hero h1 { margin: 11px 0; font-size: clamp(40px, 3.7vw, 54px); line-height: 1.35; letter-spacing: -1.2px; font-weight: 600; }
.catalog-lead { color: var(--vp-c-text-2); }
.catalog-plate { width: 100%; height: auto; max-width: 438px; justify-self: end; }
:global(.dark) .catalog-plate { filter: brightness(.85); }
.catalog-search { display: flex; align-items: center; gap: 13px; max-width: 571px; height: 54px; margin-top: 26px; padding: 0 17px; color: var(--vp-c-brand-1); background: var(--vp-c-bg-elv); border: 1px solid #9dada4; border-radius: 6px; font-size: 19px; box-shadow: 0 3px 9px rgb(21 62 43 / 2%); }
.catalog-search:focus-within { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 3px var(--vp-c-brand-soft); }
.catalog-search input { min-width: 0; flex: 1; outline: none; font-size: 16px; color: var(--vp-c-text-1); }
.catalog-search input::placeholder { color: var(--vp-c-text-2); }
.catalog-search kbd { flex: none; border: 1px solid var(--field-guide-line); padding: 4px 7px; border-radius: 4px; background: var(--vp-c-bg); color: var(--vp-c-text-2); font: 13px Arial, sans-serif; }
.catalog-grid { display: grid; grid-template-columns: 235px minmax(0, 1fr); gap: 54px; margin: 37px 0 74px; }
.catalog-topics { border-right: 1px solid var(--field-guide-line); padding-right: 30px; }
.catalog-topics h2 { font-size: 16px; font-weight: 600; line-height: 36px; margin-bottom: 14px; }
.catalog-topic-list { display: grid; gap: 3px; margin-left: -10px; }
.catalog-topic-list button { display: flex; align-items: center; gap: 11px; border-radius: 5px; padding: 9px 10px; font-size: 15px; line-height: 1.6; text-align: left; color: var(--vp-c-text-2); }
.catalog-topic-list small { margin-left: auto; font-size: 13px; font-variant-numeric: tabular-nums; }
.catalog-topic-list button:is([aria-pressed='true'], :hover) { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.catalog-topic-list [aria-pressed='true'] { font-weight: 600; }
.catalog-bar { display: flex; align-items: center; gap: 11px; padding-bottom: 14px; border-bottom: 1px solid var(--field-guide-line); }
.catalog-bar h2 { font-size: 23px; font-weight: 600; line-height: 1.55; scroll-margin-top: calc(var(--vp-nav-height) + 16px); }
.catalog-bar [role='status'] { flex: none; color: var(--vp-c-text-2); font-size: 14px; }
.catalog-resource-filter { position: relative; margin-left: auto; font-size: 14px; }
.catalog-resource-filter select { appearance: none; border: 1px solid var(--field-guide-line); border-radius: 5px; padding: 6px 32px 6px 13px; line-height: 22px; background: var(--vp-c-bg); color: var(--vp-c-text-1); color-scheme: light; }
:global(.dark) .catalog-resource-filter select { color-scheme: dark; }
.catalog-resource-filter svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.catalog-entry { position: relative; display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; gap: 12px; align-items: baseline; padding: 19px 3px; border-bottom: 1px solid var(--field-guide-line); }
.catalog-id { color: var(--vp-c-brand-1); font: 18px Georgia, serif; font-variant-numeric: tabular-nums; }
.catalog-question { display: block; width: fit-content; font-size: 17px; font-weight: 550; line-height: 1.6; }
.catalog-question::after { position: absolute; inset: 0; content: ''; }
.catalog-entry:hover :is(.catalog-question, .catalog-resource), .is-published .catalog-question { color: var(--vp-c-brand-1); }
.catalog-meta, .catalog-meta a, .catalog-resource { display: flex; gap: 6px; align-items: center; color: var(--vp-c-text-2); font-size: 13px; }
.catalog-meta { flex-wrap: wrap; margin-top: 7px; gap: 8px 14px; }
.catalog-meta button { display: inline-flex; gap: 2px; align-items: center; min-height: 24px; }
.catalog-meta button[aria-expanded="true"] svg { transform: rotate(180deg); }
.catalog-hint { position: relative; margin-top: 10px; padding: 10px 14px; border-left: 2px solid var(--vp-c-brand-1); background: var(--vp-c-bg-soft); font-size: 15px; line-height: 1.75; }
.catalog-meta button, .catalog-meta a { position: relative; z-index: 1; color: var(--vp-c-brand-1); }
.catalog-meta a:hover { text-decoration: underline; }
.catalog-resource { align-self: center; white-space: nowrap; font-size: 14px; }
.is-published .catalog-resource { padding: 4px 10px; border-radius: 4px; color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.catalog-empty { padding: 24px 0; color: var(--vp-c-text-2); }
.catalog-empty button { margin-top: 10px; color: var(--vp-c-brand-1); text-decoration: underline; }
.catalog-pager { display: flex; justify-content: center; gap: 7px; margin-top: 28px; }
.catalog-pager button { min-width: 34px; height: 34px; border: 1px solid var(--field-guide-line); border-radius: 4px; font-size: 14px; }
.catalog-pager button:hover { color: var(--vp-c-brand-1); }
.catalog-pager [aria-current='page'] { background: #276b57; color: white; border-color: transparent; }
.catalog-pager [aria-current='page']:hover { color: white; }
.catalog-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.catalog-footer { padding: 30px 16px; border-top: 1px solid var(--field-guide-line); color: var(--vp-c-text-2); font-size: 13px; text-align: center; }
.catalog-footer span { margin: 0 6px; }
.catalog-footer a:hover { text-decoration: underline; }
@media (max-width: 1180px) { .catalog-grid { gap: 34px; } }
@media (max-width: 970px) {
  .problem-catalog { padding: 0 25px; }
  .catalog-hero { grid-template-columns: 1.7fr 1fr; gap: 10px; }
  .catalog-grid { grid-template-columns: 190px minmax(0, 1fr); gap: 28px; }
  .catalog-topics { padding-right: 14px; }
  .catalog-entry { grid-template-columns: 37px minmax(0, 1fr) auto; gap: 7px; }
  .catalog-question { font-size: 16px; }
  .catalog-bar h2 { font-size: 21px; }
}
@media (max-width: 800px) {
  .problem-catalog { padding: 0 20px; }
  .catalog-grid { display: block; margin-top: 20px; }
  .catalog-topics { padding: 0; border: 0; }
  .catalog-topics h2 { display: none; }
  .catalog-topic-list { display: flex; overflow: auto; gap: 6px; margin: 0 -20px 22px; padding: 3px 20px 5px; scrollbar-width: none; }
  .catalog-topic-list button { flex: none; white-space: nowrap; font-size: 14px; gap: 6px; padding: 6px 10px; border: 1px solid var(--field-guide-line); }
  .catalog-topic-list small { display: none; }
  .catalog-hero { display: block; position: relative; padding: 34px 0 22px; }
  .catalog-eyebrow { font-size: 11px; letter-spacing: 1.3px; }
  .catalog-plate { position: absolute; width: 160px; right: 0; top: 17px; pointer-events: none; }
  .catalog-hero h1 { font-size: 39px; margin: 10px 0 15px; }
  .catalog-lead { font-size: 15px; }
  .catalog-search { max-width: none; margin-top: 18px; height: 48px; padding: 0 12px; gap: 10px; }
  .catalog-search kbd { display: none; }
}
@media (max-width: 560px) {
  .catalog-plate { width: 112px; top: 19px; right: -6px; }
  .catalog-hero { padding-top: 24px; }
  .catalog-eyebrow :is(.catalog-divider, .catalog-field) { display: none; }
  .catalog-hero h1 { font-size: 33px; margin: 5px 0 13px; }
  .catalog-lead, .catalog-search input::placeholder { font-size: 14px; }
  .catalog-bar { gap: 8px; padding-bottom: 11px; }
  .catalog-bar h2 { font-size: 19px; }
  .catalog-bar [role='status'] { font-size: 13px; }
  .catalog-resource-filter select { font-size: 13px; padding: 4px 26px 4px 8px; }
  .catalog-resource-filter svg { right: 6px; }
  .catalog-entry { grid-template-columns: 35px minmax(0, 1fr); padding: 16px 0; }
  .catalog-id { font-size: 16px; }
  .catalog-resource { grid-column: 2; justify-self: start; font-size: 13px; }
  .is-published .catalog-resource { padding: 2px 7px; }
  .catalog-entry:not(.is-published) .catalog-resource { margin-top: -4px; }
  .catalog-meta { margin-top: 5px; gap: 5px 10px; }
  .catalog-footer { font-size: 12px; }
}
@media (max-width: 370px) {
  .catalog-plate { width: 91px; }
  .catalog-bar { flex-wrap: wrap; }
}
</style>
