<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { simulate } from '../../../problems/examples/cost.mjs'

const zh = {
  groupLabel: '模型分流成本试算',
  retries: '转交强模型返工',
  failures: '返工后仍失败',
  count: n => `${n} 单`,
  summary: ({ total, passed }) => `总成本 ${total} 点，验收通过 ${passed} / 10 单。`,
  noSuccess: '没有成功任务，无法计算单位成本。',
  unitCost: (unit, comparison) => `每个成功任务 ${unit} 点，${comparison}。`,
  comparison: { equal: '与基线持平', lower: '低于基线', higher: '高于基线' },
  rolloutWarning: '成功率低于基线，未达到本例的上线要求。',
  reset: '恢复初始值',
}
const en = {
  groupLabel: 'Model routing cost experiment',
  retries: 'Reworked by the stronger model',
  failures: 'Still failed after rework',
  count: n => `${n} ${n === 1 ? 'task' : 'tasks'}`,
  summary: ({ total, passed }) => `Total cost: ${total} points. Passed: ${passed} / 10 tasks.`,
  noSuccess: 'No tasks succeeded, so the cost per successful task cannot be calculated.',
  unitCost: (unit, comparison) => `${unit} points per successful task (${comparison}).`,
  comparison: { equal: 'same as the baseline', lower: 'below the baseline', higher: 'above the baseline' },
  rolloutWarning: 'The success rate is below the baseline and does not meet this example’s rollout requirement.',
  reset: 'Reset to initial values',
}
const { lang } = useData()
const copy = computed(() => lang.value === 'en' ? en : zh)
const retried = ref(5)
const failed = ref(2)
const result = computed(() => simulate(retried.value, failed.value))
const unitMessage = computed(() => {
  const { unit } = result.value
  if (unit === null) return copy.value.noSuccess
  const comparison = unit === 10 ? 'equal' : unit < 10 ? 'lower' : 'higher'
  return copy.value.unitCost(unit.toFixed(2), copy.value.comparison[comparison])
})
function changeRetries(event) {
  retried.value = event.target.valueAsNumber
  failed.value = Math.min(failed.value, retried.value)
}
</script>

<template>
  <div class="cost-lab" role="group" :aria-label="copy.groupLabel">
    <label>{{ copy.retries }} <b>{{ copy.count(retried) }}</b>
      <input type="range" min="0" max="10" :value="retried" @input="changeRetries">
    </label>
    <label>{{ copy.failures }} <b>{{ copy.count(failed) }}</b>
      <!-- Apply the new max before writing value to avoid native range clamping on reset. -->
      <input type="range" min="0" :max="retried" :value="failed" :disabled="!retried" @input="failed = $event.target.valueAsNumber">
    </label>
    <div aria-live="polite" aria-atomic="true">
      {{ copy.summary(result) }}
      <strong>{{ unitMessage }}</strong>
      <span v-if="failed">{{ copy.rolloutWarning }}</span>
    </div>
    <button type="button" @click="retried = 5; failed = 2">{{ copy.reset }}</button>
  </div>
</template>

<style scoped>
.cost-lab { padding: 18px; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.cost-lab label, .cost-lab strong { display: block; }
.cost-lab b { float: right; }
.cost-lab input { display: block; width: 100%; height: 32px; margin: 2px 0 12px; accent-color: var(--vp-c-brand-1); }
.cost-lab div { background: var(--vp-c-bg-soft); padding: 12px; line-height: 1.8; }
.cost-lab button { margin-top: 14px; color: var(--vp-c-brand-1); text-decoration: underline; }
.cost-lab :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
</style>
