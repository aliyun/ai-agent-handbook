<script setup>
import { computed, ref } from 'vue'
import { simulate } from '../../../problems/examples/cost.mjs'

const retried = ref(5)
const failed = ref(2)
const result = computed(() => simulate(retried.value, failed.value))
function changeRetries(event) {
  retried.value = event.target.valueAsNumber
  failed.value = Math.min(failed.value, retried.value)
}
</script>

<template>
  <div class="cost-lab" role="group" aria-label="模型分流成本试算">
    <label>转交强模型返工 <b>{{ retried }} 单</b>
      <input type="range" min="0" max="10" :value="retried" @input="changeRetries">
    </label>
    <label>返工后仍失败 <b>{{ failed }} 单</b>
      <!-- Apply the new max before writing value to avoid native range clamping on reset. -->
      <input type="range" min="0" :max="retried" :value="failed" :disabled="!retried" @input="failed = $event.target.valueAsNumber">
    </label>
    <div aria-live="polite" aria-atomic="true">
      总成本 {{ result.total }} 点，验收通过 {{ result.passed }} / 10 单。
      <strong v-if="result.unit === null">没有成功任务，无法计算单位成本。</strong>
      <strong v-else>
        每个成功任务 {{ result.unit.toFixed(2) }} 点，{{ result.unit === 10 ? '与基线持平' : result.unit < 10 ? '低于基线' : '高于基线' }}。
      </strong>
      <span v-if="failed">成功率低于基线，未达到本例的上线要求。</span>
    </div>
    <button type="button" @click="retried = 5; failed = 2">恢复初始值</button>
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
