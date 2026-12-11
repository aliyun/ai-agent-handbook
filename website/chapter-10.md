# 第 10 章　Agent 异步任务与自动化流程

先读《Agent 异步任务与自动化流程综述》，了解任务模型、异步调度、定时触发和工作流，以及恢复、幂等与业务完成的责任边界。

《近期开源的 Durable Harness 对 Always-on 有什么帮助？》从经典软件的持久化技术讲起，介绍任务持久化、AgentScope Durable 的三层职责、Brain–Hands 分离与五项持续运行能力，并说明任务连续性与任务成功的区别。

《Durable Agent 详解：如何让 Agent 在云端长期稳定运行》以向五位客户发送邮件为例，说明会话恢复与任务恢复的区别，展开持久任务、原子提交和外部操作确认，再讨论云端托管与 Brain–Hands 分离的设计。

《AgentScope Durable 详解》介绍 ReActAgent、HarnessAgent 与 Durable 的分工，并通过代码示例说明请求排队、执行中插话、会话回放、异步工具、跨实例接管与多 Thread 协作。

《Super-agent 架构在企业级分布式场景下的实践》以订单导出异常工单为例，介绍 Router 与异步 Worker 的分工、跨团队验收条件更新、持久结果投递与服务重启后的接续，并给出 AgentScope Durable 的接入示例。

<ChapterIndex :chapter="10" />

<script setup>
import { onMounted } from 'vue'
import { useRouter, withBase } from 'vitepress'

const router = useRouter()
onMounted(() => {
  const hash = window.location.hash
  const id = decodeURIComponent(hash.slice(1))
  if (/^_10-/.test(id) || id === '本章小结') {
    router.go(withBase('/run/chapter-10/overview.html') + hash)
  }
})
</script>
