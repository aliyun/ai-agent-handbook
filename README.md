# AI Agent Handbook

中文 | [English](./README_EN.md)

**从模型能力到可靠的 Agent 系统**

一本由阿里云和社区共同维护的开源工程手册。我们把构建、运行和优化 Agent 时遇到的难题，放回具体的业务场景中，讲清楚当时是怎么做的，为什么这样做，又如何验证。

[在线阅读](https://aliyun.github.io/ai-agent-handbook/) · [全书目录](https://aliyun.github.io/ai-agent-handbook/contents.html) · [企业实践](https://aliyun.github.io/ai-agent-handbook/cases/) · [工程难题库](https://aliyun.github.io/ai-agent-handbook/problems/) · [在线实验](https://aliyun.github.io/ai-agent-handbook/challenges/) · [下载中英文 PDF](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0)

[![AI Agent Handbook 项目架构。以工程手册为中心，连接系统学习、工程难题库、在线实验和筹备中的工具与技能。](./public/handbook-guide-2026.png)](https://aliyun.github.io/ai-agent-handbook/)

## 从哪里开始

| 你想做什么 | 建议从这里开始 |
| --- | --- |
| 系统学习 Agent 工程 | 从[架构篇](https://aliyun.github.io/ai-agent-handbook/architecture/)和[构建篇](https://aliyun.github.io/ai-agent-handbook/build/)读起。全书共 7 篇、30 章，适合自学、备课和组织共读。 |
| 看看企业在生产环境里怎么做 | [21 个实践案例](https://aliyun.github.io/ai-agent-handbook/cases/)中，可以先读[吉利汽车的智能运维实践](https://aliyun.github.io/ai-agent-handbook/cases/chapter-27/geely.html)、[MiniMax 的长期记忆实践](https://aliyun.github.io/ai-agent-handbook/cases/chapter-28/minimax.html)和[滔搏体育的企业级智能体实践](https://aliyun.github.io/ai-agent-handbook/cases/chapter-28/topsports.html)。 |
| 排查项目里遇到的问题 | 在[工程难题库](https://aliyun.github.io/ai-agent-handbook/problems/)输入报错、现象或题号，也可以按工程领域、项目和来源筛选。每道题都附有解答、验证方法和来源。 |
| 动手验证一个想法 | 在浏览器里做[退款超时](https://aliyun.github.io/ai-agent-handbook/challenges/01-refund-timeout/)、[断点恢复](https://aliyun.github.io/ai-agent-handbook/challenges/02-resume/)、[记忆边界](https://aliyun.github.io/ai-agent-handbook/challenges/03-memory/)和[调用成本](https://aliyun.github.io/ai-agent-handbook/challenges/04-efficiency/)四个实验。修改处理逻辑，运行测试，观察结果有什么不同。 |
| 做研究或设计课程 | 对照阅读 [2026 年 1—7 月开发者调研](https://aliyun.github.io/ai-agent-handbook/survey/archive/2026-original.html)和 [11 月开发者调研](https://aliyun.github.io/ai-agent-handbook/survey.html)，再回到案例和原始资料，找一个值得验证的问题。 |

[工程工具与技能](https://aliyun.github.io/ai-agent-handbook/#tools)正在筹备。也欢迎来玩一局[海底探险](https://aliyun.github.io/ai-agent-handbook/games/)，体验 Agent 如何从一次次尝试中改进。

## 一个问题，三种读法

假如你做了一个客服 Agent。用户申请退款，Agent 调用了退款接口，却迟迟没有收到回复。**这笔钱，到底退了没有？**

直接重试，可能多退一笔。先查订单，查不到记录，也可能是因为数据还没有同步。一个看起来很简单的超时问题，牵涉到工具调用、业务状态和任务恢复。

1. **先读原理。** [第 4 章](https://aliyun.github.io/ai-agent-handbook/build/chapter-04.html)讲任务如何拆解和推进，[第 6 章](https://aliyun.github.io/ai-agent-handbook/build/chapter-06.html)讲 Agent 执行动作后，怎样核验结果。
2. **再看解法。** 打开 [Q01 退款请求超时，Agent 能再发一次吗？](https://aliyun.github.io/ai-agent-handbook/problems/q01-refund-timeout.html)，看看什么情况下可以重试，什么时候应该停下来对账。
3. **最后动手试。** 进入[退款超时实验](https://aliyun.github.io/ai-agent-handbook/challenges/01-refund-timeout/)，模拟退款已经成功、回执却丢失的情况。改完逻辑再跑一遍，看看用户最终收到了几笔退款。

## Agent 工程难题分布图

这张图把 **12 个工程领域、51 道难题和 18 个检查项** 放在了一起。点击下图，进入工程难题库的交互图谱。以下操作在网站上完成：

[![Agent 工程难题分布图。彩色等高线表示工程领域，圆点对应一道难题，金色菱形表示可以跨领域复用的检查项。](./public/handbook-atlas-2026.webp)](https://aliyun.github.io/ai-agent-handbook/problems/)

- **点击领域名称**，例如[评测与回归](https://aliyun.github.io/ai-agent-handbook/problems/?domain=评测与回归)，查看这个领域下的题目。
- **点击圆点**，查看单题的排查建议、验证方法和参考来源，再进入完整解答。
- **点击金色菱形**，例如[证据核验](https://aliyun.github.io/ai-agent-handbook/problems/?check=证据核验)，看看不同场景为什么会用到同一项检查。

有些难题来自开源项目的 GitHub Issues，有些来自阿里云开发者社区、魔搭社区、掘金、V2EX 等开发者社区，还有一些来自白皮书中的企业实践。题库共整理了 **160 条来源记录，涉及 44 个项目与平台**。同一条资料可以帮助解释多道题，题目下方会标明它与这道题的关系。

比如，在[《运维领域的智能体评测和调优实践》](https://aliyun.github.io/ai-agent-handbook/cases/chapter-25/aiops-agent-evaluation.html)中，STAROps 团队发现，一条标准答案写着“错误率约为 25%”。人工审阅时没有发现异常，工具重新查询了连续五个时间窗口，错误数却全部为零。

这时能把标准答案改成 0% 吗？还得看这段时间有没有请求，取到的数据是否完整。我们把这个细节整理成了 [Q61 如果评测集里的标准答案本身就是错的，如何发现？](https://aliyun.github.io/ai-agent-handbook/problems/q61-reference-evidence.html)，并给出了可以复算的模拟样例。

## 项目背景

2025 年 9 月，我们发布了[《AI 原生应用架构白皮书》](https://developer.aliyun.com/ebook/8479)，围绕 AI 原生应用的 DevOps 全生命周期，从架构设计、技术选型、工程实践到运维优化，对概念和重难点进行体系化的拆解。

随着模型和智能体技术的快速发展，越来越多的团队开始关心，Agent 能不能承担关键任务？从一个试点扩展到多个业务场景，如何兼顾稳定性、安全、性能和成本？多个 Agent 进入企业核心流程后，又该如何与人协作？

我们因此重新梳理了白皮书的结构，决定以开源的方式持续维护。企业实践里值得追问的细节，可以变成一道工程题。工程题中可以复现的场景，可以进一步做成实验。读者在实验和项目中发现的新问题，又会成为下一轮更新的起点。

## 章节目录

| 篇章 | 目录 | 章节范围 | 阅读重点 |
| --- | --- | --- | --- |
| [前言](./00-preface/00-preface.md) | `00-preface/` | — | 白皮书结构和背景。 |
| [智以致用：从造出智能，到用好智能](<./00-preface/智以致用：从造出智能，到用好智能.md>) | `00-preface/` | — | 从智能能力走向可靠交付，以全模态、全栈与 Harness 工程支撑规模化应用。 |
| [AI Agent 开发者调研报告（2026年11月）](./00-preface/2026-agent-survey-report.md) | `00-preface/` | — | 企业 Agent 开发、生产化、架构选型、工具链、治理与评估现状。 |
| [2026 Agent 开发者调研报告（1月-7月）](./00-preface/2026-original.md) | `00-preface/` | — | 1月-7月调研数据与分析，保留供对照阅读。 |
| [架构篇](./01-architecture/) | `01-architecture/` | 第 01–02 章 | 定义对象、判断形态、选择成熟度并建立参考架构。 |
| [构建篇](./02-build/) | `02-build/` | 第 03–06 章 | 以 Harness 为核心，组织任务、信息和行动。 |
| [运行篇](./03-run/) | `03-run/` | 第 07–12 章 | 从单 Agent 稳定运行扩展到异步、多 Agent 与分布式通信。 |
| [治理篇](./04-governance/) | `04-governance/` | 第 13–16 章 | 让运行可见、行为有边界、资产可管理、上线前可验证。 |
| [调优篇](./05-optimization/) | `05-optimization/` | 第 17–24 章 | 从模型与 Agent 两条主线构建持续优化闭环。 |
| [实践篇](./06-case-study/) | `06-case-study/` | 第 25–29 章、决策模型专题、Personal Agent 专题、FDE 专题、Agent 使用经验专题、RSI 专题 | 企业实践、垂直场景、Agent Infra 前沿探索、结构化决策、Personal Agent 观察、FDE 工程实践、Agent 使用经验与 RSI 架构选型调优。 |
| [总结与展望篇](./07-conclusion/) | `07-conclusion/` | 第 30 章 | 从 Agentic Application 走向 Agentic OS。 |

## 接下来做什么

- **持续补充企业实践和工程难题。** 跟进开源项目、开发者社区和企业案例，合并重复问题，补充可核查的来源、适用条件和验证方法。
- **把更多难题做成在线实验。** 优先选择能复现、可以比较修改前后结果的场景，逐步增加沙箱、运行时、AI 网关、观测和评测等云上体验。
- **整理工程工具与技能。** 从反复用到的检查项、回归用例和评估方法中，提炼可以带回自己项目的模板与工具。
- **继续完善手册。** 跟进 Harness、多 Agent 协作、身份与权限、数据治理、评估与调优等领域的实践，及时修订已经不再适用的结论。

## 欢迎一起共建

如果你遇到了手册里还没有解答的问题，欢迎[提交 Issue](https://github.com/aliyun/ai-agent-handbook/issues/new)。写清楚当时想完成什么、实际发生了什么、如何复现，以及已经试过哪些办法。有可公开的日志、原始讨论或验证结果，也欢迎一并附上。

我们也欢迎通过 [Pull Request](https://github.com/aliyun/ai-agent-handbook/pulls) 补充企业实践、修订章节、改进图表、贡献测试或参与翻译。可以先阅读[阅读站的本地构建与检查说明](https://github.com/aliyun/ai-agent-handbook/blob/main/WEBSITE.md)。

贡献内容应尊重原创与授权边界。涉及企业数据、客户信息、内部系统和安全细节时，请先完成必要的脱敏与许可确认。

欢迎高校等教育机构共建企业级 Agent 课程。有意合作可通过微信（max_0928）联系，备注「共建」。

## 贡献者

感谢所有参与架构设计、章节写作、案例整理与内容审校的贡献者。

| 贡献领域 | 贡献者                                                 |
| --- |-----------------------------------------------------|
| 前言 | 麻芃                                                  |
| 开发者调查报告 | 任娟、王晨                                               |
| 架构篇 | 王晨、刘军、沈林                                            |
| 构建篇 | 刘军、泮圣伟、王晨、景钊                                        |
| 运行篇 | 赵庆杰、李诗波、林清山、黄晓萌、张添翼、赵源筱、孙校、宋震、胡庆达、柳遵飞、朱桐、余华峰、罗鑫、孔可青 |
| 治理篇 | 肖长军、周洋、张磊、王方、张海彬、程书意、刘子明、饶子昊、任懿、杨永、王硕、马昕、刘宇轩、杨翊     |
| 调优篇 | 张寒萌、李盛荣、王亚宁、孙坚运、马云雷、王桢、郑前祎、刘航、陈新、高凯升                    |
| 实践篇 | 杨涛、朱颜、余艾琳、胡峻、姜剑、张添翼、赵彬、周远航、郑天、任懿、周春刚、陈梓康、闫洪磊、黄鹏程                                       |
| 总结与展望篇 | 林演                                                  |
