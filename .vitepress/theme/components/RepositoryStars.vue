<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { lang } = useData()
const stars = ref()
const label = computed(() => lang.value.startsWith('en')
  ? stars.value?.en || 'GitHub repository'
  : stars.value?.zh || 'GitHub 项目仓库')

let stop, unmounted = false
onMounted(async () => {
  try {
    const { watchStars } = await import(/* @vite-ignore */ withBase('/handbook-stars.js'))
    if (!unmounted) stop = watchStars(value => { stars.value = value })
  } catch { /* Keep the server-rendered repository link when offline. */ }
})
onUnmounted(() => {
  unmounted = true
  stop?.()
})
</script>

<template>
  <a class="hb-stars" href="https://github.com/aliyun/ai-agent-handbook"
     target="_blank" rel="noopener noreferrer" :aria-label="label" :title="label">
    <span class="hb-count" id="github-stars" aria-hidden="true" :hidden="!stars">{{ stars?.display }}</span>
  </a>
</template>

<style>
.VPNavBar .hb-stars {
  color: var(--vp-c-text-1);
  height: 36px;
  margin-left: 12px;
  pointer-events: auto;
}
.VPNavBar .hb-stars:hover { color: var(--vp-c-brand-1); }
@media (max-width: 767px) {
  .VPNavBar .hb-stars { margin-left: 0; }
}
</style>
