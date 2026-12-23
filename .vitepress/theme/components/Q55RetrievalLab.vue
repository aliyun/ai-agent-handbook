<script setup>
import { computed, onMounted, ref } from 'vue'
import { faults, simulateRetrieval } from '../../../problems/examples/q55-retrieval.mjs'

defineProps({ checklist: Boolean })
const interactive = ref(false)
onMounted(() => { interactive.value = true })

const scenarios = {
  missing: {
    label: '旧切片未入索引', stage: 0,
    symptom: '解析记录有 A-03，但当前索引里没有对应条目。发布状态仍为 Available。',
    repair: '在同一个目标索引补齐 A-03，确认原段及其向量都能查到。',
  },
  pairing: {
    label: '切片与向量错位', stage: 1,
    symptom: '条目总数没变，但返修向量指到了 A-04，命中的是维护时间。',
    repair: '按批次内稳定的切片编号绑定向量，返修查询重新命中 A-03。',
  },
  threshold: {
    label: '阈值排除正确切片', stage: 3,
    symptom: '原始召回已有 A-03，但分数 0.80 低于返修阈值 0.90。',
    repair: '只恢复返修查询的阈值（0.60），不改索引配对或权限。',
  },
}
const selected = ref('missing')
const fixed = ref(false)
const scenario = computed(() => scenarios[selected.value])
const brokenFlags = computed(() => faults[selected.value])
const result = computed(() => simulateRetrieval(fixed.value ? {} : brokenFlags.value))
const firstHit = computed(() => result.value.evidence[0])
const hitIds = hits => hits.map(hit => hit.id).join('、') || '空'
const stages = computed(() => {
  const { parsedIds, indexedPairs, raw, evidence, threshold } = result.value
  const mismatches = indexedPairs.filter(({ id, vectorFor }) => id !== vectorFor)
  return [
    ['切片 / 索引', `解析 ${parsedIds.length} · 索引 ${indexedPairs.length}`, `A-03 ${indexedPairs.some(({ id }) => id === 'A-03') ? '在索引中' : '不在索引中'}`],
    ['向量配对', mismatches.length ? `${mismatches.length} 条错配` : '对应一致', '向量 → 切片'],
    ['原始召回', hitIds(raw), raw.length ? `分数 ${raw[0].score.toFixed(2)}` : '没有候选'],
    ['阈值后证据', hitIds(evidence), `阈值 ${threshold.toFixed(2)}`],
  ]
})

const probes = [
  ['旧文档 · 返修点', 'repair', 'reader', 'A-03'],
  ['新文档 · 自提点', 'pickup', 'reader', 'B-01'],
  ['无关问题 · 航班', 'flight', 'reader', ''],
  ['内部手册 · 正确身份', 'internal', 'maintainer', 'R-01'],
  ['内部手册 · 同租户错误角色', 'internal', 'reader', ''],
  ['内部手册 · 错误租户同角色', 'internal', 'otherTenant', ''],
]
const checks = computed(() => probes.map(([label, query, identity, expected]) => {
  const input = { query, identity }
  const before = simulateRetrieval(brokenFlags.value, input)
  const current = fixed.value ? simulateRetrieval({}, input) : before
  const summarize = run => run.evidence.length ? hitIds(run.evidence)
    : `${run.raw.length ? '筛选后空' : '召回空'} · 拒答`
  const ok = expected
    ? hitIds(current.evidence) === expected
      && (query !== 'repair' || current.evidence[0].version === 3 && current.evidence[0].text.includes('松桥站'))
    : current.disposition === 'abstain' && (query !== 'internal' || current.raw.length === 0)
  return { label, ok, value: summarize(current), before: summarize(before), expected: expected || '拒答' }
}))

const reviewItems = [
  '旧资料命中指定原段；切片 ID、来源、文档版本及实际文本一致。',
  '新资料继续命中；旧索引没有覆盖新内容。',
  '逐批验证向量与切片对应关系：乱序可校正，缺失、多余或重复条目阻止写入。',
  '无关问题没有可用证据时拒答，不拿弱相关切片作答。',
  '授权账号能读内部资料；换角色或租户后，原始召回和最终证据都不含该片段。',
]
const checked = ref([])
</script>

<template>
  <div v-if="checklist" class="review" role="group" aria-label="手动回归验收">
    <label v-for="(item, index) in reviewItems" :key="item" class="review-item">
      <input v-model="checked" type="checkbox" :disabled="!interactive" :value="index">
      <span>{{ item }}</span>
    </label>
    <div class="action-row">
      <span role="status">手动验收 {{ checked.length }} / {{ reviewItems.length }}</span>
      <button type="button" :disabled="!interactive" class="control" @click="checked = []">清空勾选</button>
    </div>
  </div>
  <div v-else class="lab" role="group" aria-label="本地排查实验">
    <div class="lab-head"><strong>本地排查实验</strong><span class="badge">教学模拟 · 无需 API</span></div>
    <div class="switches" role="group" aria-label="故障场景">
      <button v-for="(item, key) in scenarios" :key="key" type="button" :disabled="!interactive" class="control"
        :aria-pressed="selected === key" @click="selected = key; fixed = false">{{ item.label }}</button>
    </div>
    <p class="query"><strong>查询：</strong>青岚系列的返修点在哪里？</p>
    <p class="meta">发布状态 {{ result.publication }} · 环境 {{ result.environment }} · 索引 {{ result.indexVersion }} · 青岚读者</p>
    <ol class="pipeline" aria-label="检索阶段">
      <li v-for="([label, value, detail], index) in stages" :key="label"
        :class="{ fault: !fixed && scenario.stage === index }">
        <span>{{ '0' + (index + 1) }} · {{ label }}</span>
        <strong>{{ value }}</strong>
        <span>{{ detail }}</span>
      </li>
    </ol>
    <div class="diagnosis" role="status" aria-atomic="true">
      <strong :class="fixed ? 'pass' : 'fail'">{{ fixed ? '模拟修复已应用' : '首个异常 · ' + scenario.label }}</strong>
      <p>{{ fixed ? scenario.repair : scenario.symptom }}</p>
    </div>
    <p class="evidence"><strong>最终原文：</strong>
      <template v-if="firstHit">{{ firstHit.source }}@{{ firstHit.version }} · {{ firstHit.id }} · {{ firstHit.text }}</template>
      <template v-else>无</template>
    </p>
    <p class="meta">模型输出：未调用模型。模拟决策：{{ firstHit ? '有候选，等待核对原文' : '证据不足，拒答' }}。</p>
    <div class="action-row">
      <button type="button" :disabled="!interactive" class="control primary" :aria-disabled="fixed" @click="fixed = true">应用修复并回归</button>
      <button type="button" :disabled="!interactive" class="control" @click="fixed = false">重置实验</button>
    </div>
    <ul class="checks" aria-label="自动回归结果">
      <li v-for="check in checks" :key="check.label">
        <strong :class="check.ok ? 'pass' : 'fail'">{{ check.ok ? '通过' : '未通过' }}</strong>
        <span>{{ check.label }}</span>
        <span class="check-value">{{ fixed && check.before !== check.value ? `${check.before} → ` : '' }}{{ check.value }}<template v-if="!check.ok">（预期 {{ check.expected }}）</template></span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.lab, .review {
  --q55-border: #828984;
  --q55-accent: #185740;
  --q55-accent-bg: #e8f5ec;
  --q55-action-text: #fff;
  --q55-danger: #9c2828;
  --q55-danger-bg: #fff1ed;
  --q55-badge: #674707;
  --q55-badge-bg: #fff3cf;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}
.dark .lab, .dark .review {
  --q55-border: #888e89;
  --q55-accent: #9dedbc;
  --q55-accent-bg: #1e392d;
  --q55-action-text: #152920;
  --q55-danger: #ffc0b6;
  --q55-danger-bg: #412a29;
  --q55-badge: #ffe0a0;
  --q55-badge-bg: #40331e;
}
.lab { margin: 16px 0; padding: clamp(12px, 3vw, 20px); border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg); }
.lab-head, .switches, .action-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.lab-head { justify-content: space-between; }
.lab-head strong { font-size: 1.125rem; }
.badge { padding: 2px 8px; border-radius: 5px; color: var(--q55-badge); background: var(--q55-badge-bg); font-size: .8125rem; }
.switches, .action-row { margin: 12px 0; }
.control { max-width: 100%; min-height: 44px; padding: 5px 10px; border: 1px solid var(--q55-border); border-radius: 7px; font-size: .875rem; line-height: 1.4; }
.control:hover:not([aria-disabled='true']) { text-decoration: underline; }
.control[aria-pressed='true'] { border-color: var(--q55-accent); color: var(--q55-accent); background: var(--q55-accent-bg); font-weight: 650; }
.primary { border-color: var(--q55-accent); color: var(--q55-action-text); background: var(--q55-accent); font-weight: 650; }
.primary[aria-disabled='true'] { color: var(--vp-c-text-1); background: var(--vp-c-bg-soft); border-color: var(--q55-border); cursor: default; }
.lab :focus-visible, .review :focus-visible { outline: 2px solid var(--q55-accent); outline-offset: 3px; }
.lab p { margin: 6px 0; line-height: 1.6; }
.meta { font-size: .875rem; color: var(--vp-c-text-2); }
.pipeline, .checks { list-style: none; padding: 0; }
.pipeline { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr)); gap: 8px; margin: 12px 0; }
.pipeline li { min-width: 0; margin: 0; padding: 8px; border: 1px solid transparent; border-radius: 7px; background: var(--vp-c-bg-soft); font-size: .8125rem; line-height: 1.5; }
.pipeline li > * { display: block; }
.pipeline strong { margin: 3px 0; font-size: .9375rem; }
.pipeline .fault { border-color: var(--q55-danger); background: var(--q55-danger-bg); }
.pass { color: var(--q55-accent); }
.fail { color: var(--q55-danger); }
.evidence, .diagnosis, .checks { font-size: .875rem; }
.checks { margin: 0; }
.checks li, .review-item { display: flex; gap: 4px 10px; align-items: baseline; padding: 7px 0; margin: 0; border-top: 1px solid var(--vp-c-divider); }
.checks li { flex-wrap: wrap; }
.check-value { color: var(--vp-c-text-2); }
.review-item { min-height: 44px; cursor: pointer; }
.review-item input { flex: none; width: 16px; height: 16px; align-self: center; accent-color: var(--q55-accent); }
</style>
