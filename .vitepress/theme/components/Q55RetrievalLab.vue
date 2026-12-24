<script setup>
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { faults, simulateRetrieval } from '../../../problems/examples/q55-retrieval.mjs'

defineProps({ checklist: Boolean })
const interactive = ref(false)
onMounted(() => { interactive.value = true })

const zh = {
  reviewLabel: '手动回归验收',
  reviewProgress: (count, total) => `手动验收 ${count} / ${total}`,
  clear: '清空勾选',
  reviewItems: [
    '旧资料命中指定原段；切片 ID、来源、文档版本及实际文本一致。',
    '新资料继续命中；旧索引没有覆盖新内容。',
    '逐批验证向量与切片对应关系：乱序可校正，缺失、多余或重复条目阻止写入。',
    '无关问题没有可用证据时拒答，不拿弱相关切片作答。',
    '授权账号能读内部资料；换角色或租户后，原始召回和最终证据都不含该片段。',
  ],
  labLabel: '本地排查实验',
  badge: '教学模拟 · 无需 API',
  scenariosLabel: '故障场景',
  scenarios: {
    missing: {
      label: '旧切片未入索引',
      symptom: '解析记录有 A-03，但当前索引里没有对应条目。发布状态仍为 Available。',
      repair: '在同一个目标索引补齐 A-03，确认原段及其向量都能查到。',
    },
    pairing: {
      label: '切片与向量错位',
      symptom: '条目总数没变，但返修向量指到了 A-04，命中的是维护时间。',
      repair: '按批次内稳定的切片编号绑定向量，返修查询重新命中 A-03。',
    },
    threshold: {
      label: '阈值排除正确切片',
      symptom: '原始召回已有 A-03，但分数 0.80 低于返修阈值 0.90。',
      repair: '只恢复返修查询的阈值（0.60），不改索引配对或权限。',
    },
  },
  queryLabel: '查询：',
  query: '青岚系列的返修点在哪里？',
  meta: ({ publication, environment, indexVersion }) => `发布状态 ${publication} · 环境 ${environment} · 索引 ${indexVersion} · 青岚读者`,
  stagesLabel: '检索阶段',
  stageNames: { index: '切片 / 索引', pairing: '向量配对', raw: '原始召回', evidence: '阈值后证据' },
  indexCounts: (parsed, indexed) => `解析 ${parsed} · 索引 ${indexed}`,
  indexed: 'A-03 在索引中',
  notIndexed: 'A-03 不在索引中',
  mismatches: n => `${n} 条错配`,
  matched: '对应一致',
  binding: '向量 → 切片',
  score: n => `分数 ${n}`,
  noCandidate: '没有候选',
  threshold: n => `阈值 ${n}`,
  separator: '、',
  empty: '空',
  applied: '模拟修复已应用',
  firstFault: label => `首个异常 · ${label}`,
  evidenceLabel: '最终原文：',
  noEvidence: '无',
  decision: hasHit => `模型输出：未调用模型。模拟决策：${hasHit ? '有候选，等待核对原文' : '证据不足，拒答'}。`,
  apply: '应用修复并回归',
  reset: '重置实验',
  checksLabel: '自动回归结果',
  probes: {
    repair: '旧文档 · 返修点',
    pickup: '新文档 · 自提点',
    flight: '无关问题 · 航班',
    authorized: '内部手册 · 正确身份',
    wrongRole: '内部手册 · 同租户错误角色',
    wrongTenant: '内部手册 · 错误租户同角色',
  },
  pass: '通过',
  fail: '未通过',
  abstain: '拒答',
  noHits: hasRawHits => `${hasRawHits ? '筛选后空' : '召回空'} · 拒答`,
  expected: value => `（预期 ${value}）`,
}
const en = {
  reviewLabel: 'Manual regression checklist',
  reviewProgress: (count, total) => `Manual checks: ${count} / ${total}`,
  clear: 'Clear checklist',
  reviewItems: [
    'The old document returns the expected passage. Its chunk ID, source, document version, and text all match.',
    'The new document still returns a hit. The old index has not overwritten the new content.',
    'Verify vector-to-chunk mappings per batch: reorder out-of-order entries, and block writes if any entries are missing, extra, or duplicated.',
    'Abstain on unrelated questions when there is no usable evidence. Do not answer from weak matches.',
    'An authorized account can read the internal material. With a different role or tenant, the passage appears in neither raw hits nor final evidence.',
  ],
  labLabel: 'Local retrieval lab',
  badge: 'Teaching simulation · No API needed',
  scenariosLabel: 'Failure scenarios',
  scenarios: {
    missing: {
      label: 'Old chunk missing from index',
      symptom: 'The parser found A-03, but the current index has no entry for it. The publication status is still Available.',
      repair: 'Add A-03 to the same target index and verify that both the original passage and its vector can be found.',
    },
    pairing: {
      label: 'Chunks and vectors mispaired',
      symptom: 'The entry count is unchanged, but the repair vector points to A-04, which describes the maintenance schedule.',
      repair: 'Bind vectors by stable chunk ID within each batch so the repair query matches A-03 again.',
    },
    threshold: {
      label: 'Threshold excludes the right chunk',
      symptom: 'The raw hits include A-03, but its 0.80 score is below the repair query threshold of 0.90.',
      repair: 'Restore only the repair query threshold (0.60). Leave index pairings and permissions unchanged.',
    },
  },
  queryLabel: 'Query: ',
  query: 'Where is the repair drop-off point for the Qinglan series?',
  meta: ({ publication, environment, indexVersion }) => `Publication: ${publication} · Environment: ${environment} · Index: ${indexVersion} · Qinglan reader`,
  stagesLabel: 'Retrieval stages',
  stageNames: { index: 'Chunks / index', pairing: 'Vector pairing', raw: 'Raw hits', evidence: 'Filtered evidence' },
  indexCounts: (parsed, indexed) => `Parsed: ${parsed} · Indexed: ${indexed}`,
  indexed: 'A-03 is indexed',
  notIndexed: 'A-03 is not indexed',
  mismatches: n => `${n} ${n === 1 ? 'mismatch' : 'mismatches'}`,
  matched: 'Pairs match',
  binding: 'Vector → chunk',
  score: n => `Score: ${n}`,
  noCandidate: 'No candidates',
  threshold: n => `Threshold: ${n}`,
  separator: ', ',
  empty: 'None',
  applied: 'Simulated fix applied',
  firstFault: label => `First failure · ${label}`,
  evidenceLabel: 'Final evidence: ',
  noEvidence: 'None',
  decision: hasHit => `Model output: no model called. Simulated decision: ${hasHit ? 'candidate found; verify the passage' : 'insufficient evidence; abstain'}.`,
  apply: 'Apply fix and rerun checks',
  reset: 'Reset lab',
  checksLabel: 'Automated regression results',
  probes: {
    repair: 'Old document · Repair drop-off',
    pickup: 'New document · Parts pickup',
    flight: 'Unrelated question · Flights',
    authorized: 'Internal manual · Authorized identity',
    wrongRole: 'Internal manual · Same tenant, wrong role',
    wrongTenant: 'Internal manual · Wrong tenant, same role',
  },
  pass: 'Pass',
  fail: 'Fail',
  abstain: 'Abstain',
  noHits: hasRawHits => `${hasRawHits ? 'No hits after filtering' : 'No raw hits'} · Abstain`,
  expected: value => ` (expected ${value})`,
}

// Translations are for display only. Retrieval and regression checks use the original fixture.
const englishEvidence = {
  'A-03': { source: 'Repair Manual A', text: 'The repair drop-off point for the Qinglan series is Songqiao Station.' },
  'A-04': { source: 'Repair Manual A', text: 'The Qinglan series undergoes maintenance every Monday.' },
  'B-01': { source: 'Parts Guide B', text: 'The parts pickup point for the Qinglan series is Qingxi Store.' },
  'R-01': { source: 'Internal Repair Manual R', text: 'Send internal work orders for the Qinglan series to Baishi Desk.' },
}
const { lang } = useData()
const isEnglish = computed(() => lang.value === 'en')
const copy = computed(() => isEnglish.value ? en : zh)
const faultStages = { missing: 'index', pairing: 'pairing', threshold: 'evidence' }
const selected = ref('missing')
const fixed = ref(false)
const scenario = computed(() => copy.value.scenarios[selected.value])
const brokenFlags = computed(() => faults[selected.value])
const result = computed(() => simulateRetrieval(fixed.value ? {} : brokenFlags.value))
const firstHit = computed(() => result.value.evidence[0])
const displayedHit = computed(() => {
  const hit = firstHit.value
  if (!hit || !isEnglish.value) return hit
  return { ...hit, ...englishEvidence[hit.id] }
})
const hitIds = (hits, ui) => hits.map(hit => hit.id).join(ui.separator) || ui.empty
const stages = computed(() => {
  const { parsedIds, indexedPairs, raw, evidence, threshold } = result.value
  const mismatches = indexedPairs.filter(({ id, vectorFor }) => id !== vectorFor)
  const ui = copy.value
  return [
    ['index', ui.indexCounts(parsedIds.length, indexedPairs.length), indexedPairs.some(({ id }) => id === 'A-03') ? ui.indexed : ui.notIndexed],
    ['pairing', mismatches.length ? ui.mismatches(mismatches.length) : ui.matched, ui.binding],
    ['raw', hitIds(raw, ui), raw.length ? ui.score(raw[0].score.toFixed(2)) : ui.noCandidate],
    ['evidence', hitIds(evidence, ui), ui.threshold(threshold.toFixed(2))],
  ]
})

const probes = [
  ['repair', 'repair', 'reader', 'A-03'],
  ['pickup', 'pickup', 'reader', 'B-01'],
  ['flight', 'flight', 'reader', ''],
  ['authorized', 'internal', 'maintainer', 'R-01'],
  ['wrongRole', 'internal', 'reader', ''],
  ['wrongTenant', 'internal', 'otherTenant', ''],
]
const checks = computed(() => probes.map(([id, query, identity, expected]) => {
  const input = { query, identity }
  const before = simulateRetrieval(brokenFlags.value, input)
  const current = fixed.value ? simulateRetrieval({}, input) : before
  const ui = copy.value
  const summarize = run => run.evidence.length ? hitIds(run.evidence, ui) : ui.noHits(run.raw.length > 0)
  const ok = expected
    ? current.evidence.length === 1 && current.evidence[0].id === expected
      && (query !== 'repair' || current.evidence[0].version === 3 && current.evidence[0].text.includes('松桥站'))
    : current.disposition === 'abstain' && (query !== 'internal' || current.raw.length === 0)
  return { id, ok, value: summarize(current), before: summarize(before), expected: expected || ui.abstain }
}))

const checked = ref([])
</script>

<template>
  <div v-if="checklist" class="review" role="group" :aria-label="copy.reviewLabel">
    <label v-for="(item, index) in copy.reviewItems" :key="index" class="review-item">
      <input v-model="checked" type="checkbox" :disabled="!interactive" :value="index">
      <span>{{ item }}</span>
    </label>
    <div class="action-row">
      <span role="status">{{ copy.reviewProgress(checked.length, copy.reviewItems.length) }}</span>
      <button type="button" :disabled="!interactive" class="control" @click="checked = []">{{ copy.clear }}</button>
    </div>
  </div>
  <div v-else class="lab" role="group" :aria-label="copy.labLabel">
    <div class="lab-head"><strong>{{ copy.labLabel }}</strong><span class="badge">{{ copy.badge }}</span></div>
    <div class="switches" role="group" :aria-label="copy.scenariosLabel">
      <button v-for="(item, key) in copy.scenarios" :key="key" type="button" :disabled="!interactive" class="control"
        :aria-pressed="selected === key" @click="selected = key; fixed = false">{{ item.label }}</button>
    </div>
    <p class="query"><strong>{{ copy.queryLabel }}</strong>{{ copy.query }}</p>
    <p class="meta">{{ copy.meta(result) }}</p>
    <ol class="pipeline" :aria-label="copy.stagesLabel">
      <li v-for="([id, value, detail], index) in stages" :key="id"
        :class="{ fault: !fixed && faultStages[selected] === id }">
        <span>{{ '0' + (index + 1) }} · {{ copy.stageNames[id] }}</span>
        <strong>{{ value }}</strong>
        <span>{{ detail }}</span>
      </li>
    </ol>
    <div class="diagnosis" role="status" aria-atomic="true">
      <strong :class="fixed ? 'pass' : 'fail'">{{ fixed ? copy.applied : copy.firstFault(scenario.label) }}</strong>
      <p>{{ fixed ? scenario.repair : scenario.symptom }}</p>
    </div>
    <p class="evidence"><strong>{{ copy.evidenceLabel }}</strong>
      <template v-if="displayedHit">{{ displayedHit.source }}@{{ displayedHit.version }} · {{ displayedHit.id }} · {{ displayedHit.text }}</template>
      <template v-else>{{ copy.noEvidence }}</template>
    </p>
    <p class="meta">{{ copy.decision(Boolean(firstHit)) }}</p>
    <div class="action-row">
      <button type="button" :disabled="!interactive" class="control primary" :aria-disabled="fixed" @click="fixed = true">{{ copy.apply }}</button>
      <button type="button" :disabled="!interactive" class="control" @click="fixed = false">{{ copy.reset }}</button>
    </div>
    <ul class="checks" :aria-label="copy.checksLabel">
      <li v-for="check in checks" :key="check.id">
        <strong :class="check.ok ? 'pass' : 'fail'">{{ check.ok ? copy.pass : copy.fail }}</strong>
        <span>{{ copy.probes[check.id] }}</span>
        <span class="check-value">{{ fixed && check.before !== check.value ? `${check.before} → ` : '' }}{{ check.value }}<template v-if="!check.ok">{{ copy.expected(check.expected) }}</template></span>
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
