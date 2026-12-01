# 第 03 章　范式：Harness 的主流构建方式和责任边界

本章先说明 Harness 的四类构建入口及其责任边界，再结合工程实践讨论标准化底座之上仍需由团队决定的缓存、工具、安全、记忆与评测策略。

**01 Harness 的主流构建方式和责任边界综述**：比较高代码框架、产品化 Harness、Managed Agents 与 Agent 云产品，明确可复用能力、应用责任和 Agent Platform 的规模化交付边界。

**02 缰绳握在人手里：Agent Harness 标准化后，工程师还要握住什么？**：从成本与可靠性出发，讨论前缀缓存、工具契约、执行安全、长期记忆和评测回流中的具体取舍。

<ChapterIndex :chapter="3" />

<script setup>
import { onMounted } from 'vue'
import { useRouter, withBase } from 'vitepress'

const router = useRouter()

onMounted(() => {
  const hash = window.location.hash
  const id = decodeURIComponent(hash.slice(1))
  if (/^_3-/.test(id)) {
    const target = withBase('/build/chapter-03/overview.html') + hash
    window.history.replaceState(window.history.state, '', target)
    router.go(target)
  }
})
</script>
