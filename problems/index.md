---
description: 按主题浏览 50 个 Agent 工程问题，查找已发布的解答、相关章节和代码实战。
aside: false
---

<script setup>
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'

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
    ['Q01', '退款请求超时，Agent 能再发一次吗？', '04'],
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

const resources = {
  Q01: {
    answer: '/problems/q01-refund-timeout.html',
    challenge: '/challenges/01-refund-timeout/',
    regression: '/problems/q01-refund-timeout.html#r01',
    checklist: '/problems/q01-refund-timeout.html#c01',
  },
  Q06: { challenge: '/challenges/02-resume/' },
  Q11: { challenge: '/challenges/03-memory/' },
  Q31: { challenge: '/challenges/04-efficiency/' },
}

const ready = ref(false)
const searchInput = ref(null)
const query = ref('')
const topic = ref('')
const resource = ref('')
onMounted(() => { ready.value = true })

const total = groups.reduce((count, group) => count + group.entries.length, 0)
const published = groups.reduce((count, group) =>
  count + group.entries.filter(([id]) => resources[id]?.answer).length, 0)
const visibleGroups = computed(() => {
  const terms = query.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean)
  return groups.filter(group => !topic.value || group.id === topic.value).map(group => ({
    ...group,
    entries: group.entries.filter(([id, title]) => {
      const text = `${id} ${title} ${group.label}`.normalize('NFKC').toLowerCase()
      return (!resource.value || resources[id]?.[resource.value]) && terms.every(term => text.includes(term))
    }),
  })).filter(group => group.entries.length)
})
const matches = computed(() => visibleGroups.value.reduce((count, group) => count + group.entries.length, 0))
function resetFilters() {
  query.value = ''
  topic.value = ''
  resource.value = ''
  searchInput.value?.focus()
}
</script>

# Agent 工程问题库

<div class="problem-catalog">
  <p>从一个具体故障出发，找工程解法、相关章节和可运行的实验。目前有 <strong>{{ total }} 个问题</strong>，其中 <strong>{{ published }} 个已发布完整解答</strong>。标为「待发布」的题目只有相关资料，尚无独立解答。</p>
  <div v-if="ready" class="catalog-filters" role="group" aria-label="查找工程问题">
    <label class="catalog-search">搜索工程问题
      <input ref="searchInput" v-model="query" type="search" placeholder="例如：Q06、任务中断、Token">
    </label>
    <label>主题
      <select v-model="topic">
        <option value="">全部主题</option>
        <option v-for="group in groups" :key="group.id" :value="group.id">{{ group.label }}</option>
      </select>
    </label>
    <label>资源
      <select v-model="resource">
        <option value="">全部资源</option>
        <option value="answer">完整解答</option>
        <option value="challenge">代码实战</option>
        <option value="checklist">检查清单</option>
      </select>
    </label>
  </div>
  <div class="catalog-results">
    <p role="status">显示 {{ matches }} / {{ total }} 个问题</p>
    <button v-if="query || topic || resource" type="button" @click="resetFilters">清除筛选</button>
  </div>
  <p v-if="!matches" class="catalog-empty">没有匹配的问题。试试其他编号或关键词，或放宽筛选条件。</p>
  <section v-for="group in visibleGroups" :key="group.id" :aria-labelledby="`catalog-${group.id}`" class="catalog-group">
    <h2 :id="`catalog-${group.id}`">{{ group.label }}</h2>
    <ul class="catalog-list" role="list">
      <li v-for="[id, title, chapter] in group.entries" :key="id" class="catalog-entry">
        <span class="catalog-id">{{ id }}</span>
        <div class="catalog-body">
          <div class="catalog-heading">
            <a v-if="resources[id]?.answer" :href="withBase(resources[id].answer)">{{ title }}</a>
            <span v-else>{{ title }}</span>
            <span class="catalog-status" :class="{ 'is-published': resources[id]?.answer }">{{ resources[id]?.answer ? '完整解答' : '待发布' }}</span>
          </div>
          <div class="catalog-links">
            <a :href="withBase(chapters[chapter])">相关章节：第 {{ chapter }} 章</a>
            <a v-if="resources[id]?.challenge" :href="withBase(resources[id].challenge)">代码实战</a>
            <a v-if="resources[id]?.regression" :href="withBase(resources[id].regression)">R01 回归测试</a>
            <a v-if="resources[id]?.checklist" :href="withBase(resources[id].checklist)">C01 检查清单</a>
          </div>
        </div>
      </li>
    </ul>
  </section>
</div>

想系统学习工程机制，去[全书目录](/contents.html)；想动手修改 Agent 的行为，去[代码实战](/challenges/)。

<style scoped>
.catalog-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.catalog-filters label { display: grid; gap: 0.25rem; color: var(--vp-c-text-2); font-size: 0.875rem; }
.catalog-search { flex: 1 1 15rem; }
.catalog-filters input, .catalog-filters select {
  width: 100%;
  min-width: 0;
  min-height: 2.5rem;
  padding: 0.375rem 0.625rem;
  border: 1px solid var(--vp-c-text-2);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
}
.catalog-filters select { appearance: auto; }
.catalog-filters :focus-visible, .catalog-results button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.catalog-results { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; margin-top: 0.75rem; }
.catalog-results p { margin: 0; color: var(--vp-c-text-2); font-size: 0.875rem; }
.catalog-results button { color: var(--vp-c-brand-1); text-decoration: underline; padding: 0.25rem; }
.catalog-empty { padding: 1rem; border-radius: 6px; background: var(--vp-c-bg-soft); }
.catalog-group h2 { margin: 1.5rem 0 0.25rem; border-top: none; padding-top: 0; }
.catalog-list { list-style: none; padding: 0; margin: 0; }
.catalog-entry {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.75rem;
  margin: 0;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.catalog-id { color: var(--vp-c-text-2); font: 600 0.8125rem/1.5 var(--vp-font-family-mono); margin-top: 0.2rem; }
.catalog-heading, .catalog-links { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 0.625rem; }
.catalog-heading { font-weight: 600; }
.catalog-status {
  padding: 0.1rem 0.45rem;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
  line-height: 1.4;
  font-weight: 500;
  white-space: nowrap;
}
.catalog-status.is-published { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.catalog-links { margin-top: 0.15rem; column-gap: 0.875rem; font-size: 0.875rem; }
@media (max-width: 480px) {
  .catalog-search { flex-basis: 100%; }
  .catalog-filters label:not(.catalog-search) { flex: 1 1 0; min-width: 0; }
}
</style>
