<script setup>
import { computed, onMounted, ref } from 'vue';
import { useData } from 'vitepress';

const { lang } = useData();
const scenario = ref('A');
const interactive = ref(false);
onMounted(() => { interactive.value = true; });
const times = ['10:00:00', '10:00:05', '10:00:06', '10:00:08'];
const zh = {
  controlsLabel: '切换模拟情形',
  tableLabel: 'Agent 所见与支付侧结果的时间线',
  columns: ['时间', 'Agent 看见的情况', '支付侧实际情况'],
  observations: ['保存原退款操作及幂等键 K1，发出请求', '请求超时', '第一次查不到记录', '在允许的间隔后再次查询'],
  cases: {
    A: {
      title: '回执丢失',
      facts: ['支付侧受理', '退款已生效，回执丢失', '查询结果尚未同步', '查到原操作成功'],
      risk: '第一次查不到时用新键补发，可能多退 80 元。',
    },
    B: {
      title: '请求未送达',
      facts: ['支付侧没有收到请求', '没有退款', '没有退款', '仍查不到，单凭这次查询不能断言未执行'],
      risk: '没有成功证据就说「已退款」，用户会收到错误通知。',
    },
  },
};
const en = {
  controlsLabel: 'Choose a simulated scenario',
  tableLabel: 'Timeline of agent observations and payment provider outcomes',
  columns: ['Time', 'What the agent sees', 'Payment provider outcome'],
  observations: ['Save the original refund operation and idempotency key K1, then send the request', 'The request times out', 'The first lookup finds no record', 'Check again after the allowed interval'],
  cases: {
    A: {
      title: 'Response lost',
      facts: ['The provider accepts the request', 'The refund succeeds, but the response is lost', 'The lookup result has not synced yet', 'The lookup confirms the original refund succeeded'],
      risk: 'Retrying with a new key after the first lookup finds nothing could refund an extra ¥80.',
    },
    B: {
      title: 'Request not delivered',
      facts: ['The provider never receives the request', 'No refund', 'No refund', 'Still no record. This lookup alone does not prove the refund did not run.'],
      risk: 'Saying “refunded” without evidence of success gives the user an incorrect notification.',
    },
  },
};
const copy = computed(() => lang.value === 'en' ? en : zh);
</script>

<template>
  <div class="refund-timeline">
    <div class="refund-controls" role="group" :aria-label="copy.controlsLabel">
      <button v-for="(item, id) in copy.cases" :key="id" type="button"
        :disabled="!interactive" :aria-pressed="scenario === id" @click="scenario = id">{{ id }} · {{ item.title }}</button>
    </div>
    <div aria-live="polite">
      <table :aria-label="copy.tableLabel">
        <thead><tr><th v-for="(heading, index) in copy.columns" :key="index" scope="col">{{ heading }}</th></tr></thead>
        <tbody>
          <tr v-for="(time, index) in times" :key="time">
            <td>{{ time }}</td><td>{{ copy.observations[index] }}</td><td>{{ copy.cases[scenario].facts[index] }}</td>
          </tr>
        </tbody>
      </table>
      <p class="refund-risk">{{ copy.cases[scenario].risk }}</p>
    </div>
  </div>
</template>

<style scoped>
.refund-timeline { border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; }
.refund-controls { display: flex; flex-wrap: wrap; padding: 0.25rem; gap: 0.25rem; background: var(--vp-c-bg-soft); }
.refund-controls button { padding: 0.55rem 0.75rem; border-radius: 5px; font-weight: 600; }
.refund-controls button[aria-pressed='true'] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.refund-controls button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: -2px; }
.refund-timeline table { display: table; width: 100%; margin: 0; }
.refund-timeline td, .refund-timeline th { vertical-align: top; padding: 0.5rem; }
.refund-timeline td:first-child { font-variant-numeric: tabular-nums; white-space: nowrap; }
.refund-risk { padding: 0 0.75rem; color: var(--vp-c-text-2); }
</style>
