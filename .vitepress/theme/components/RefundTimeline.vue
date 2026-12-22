<script setup>
import { ref } from 'vue';

const scenario = ref('A');
const cases = {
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
};
const steps = [
  ['10:00:00', '保存原退款操作及幂等键 K1，发出请求'],
  ['10:00:05', '请求超时'],
  ['10:00:06', '第一次查不到记录'],
  ['10:00:08', '在允许的间隔后再次查询'],
];
</script>

<template>
  <div class="refund-timeline">
    <div class="refund-controls" role="group" aria-label="切换模拟情形">
      <button v-for="(item, id) in cases" :key="id" type="button"
        :aria-pressed="scenario === id" @click="scenario = id">{{ id }} · {{ item.title }}</button>
    </div>
    <div aria-live="polite">
      <table aria-label="Agent 所见与支付侧结果的时间线">
        <thead><tr><th scope="col">时间</th><th scope="col">Agent 看见的情况</th><th scope="col">支付侧实际情况</th></tr></thead>
        <tbody>
          <tr v-for="([time, observation], index) in steps" :key="time">
            <td>{{ time }}</td><td>{{ observation }}</td><td>{{ cases[scenario].facts[index] }}</td>
          </tr>
        </tbody>
      </table>
      <p class="refund-risk">{{ cases[scenario].risk }}</p>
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
