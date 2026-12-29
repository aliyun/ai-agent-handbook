# AI Agent Handbook

中文 | [English](./README_EN.md)

**从模型到可靠的 Agent 系统**

一本由阿里云和社区共同维护的开源工程手册。既有教程，可用于体系化的学习；也有实践，汇集企业生产中的常见难题。每周更新，不断篇。

[在线阅读](https://aliyun.github.io/ai-agent-handbook/) · [下载中英文 PDF](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0)

[![AI Agent Handbook 项目架构。以工程手册为中心，连接系统学习、工程难题库、在线实验和筹备中的工具与技能。](https://aliyun.github.io/ai-agent-handbook/handbook-guide-2026.png)](https://aliyun.github.io/ai-agent-handbook/)

## 从哪里开始

| 你想做什么 | 建议从这里开始 |
| --- | --- |
| 教程 | 从[架构篇](https://aliyun.github.io/ai-agent-handbook/architecture/)和[构建篇](https://aliyun.github.io/ai-agent-handbook/build/)读起。全书共 7 篇、30 章，适合自学、备课和组织共读。 |
| 真实的企业落地 | [实践案例](https://aliyun.github.io/ai-agent-handbook/cases/)汇总了阿里云自身和云上客户的实践经验。 |
| 工程难题库 | [工程难题库](https://aliyun.github.io/ai-agent-handbook/problems/) 从全球主流开源项目和开发者社区，采集有共性、可验证的工程难题。 |
| 在线实验 | [退款超时](https://aliyun.github.io/ai-agent-handbook/challenges/01-refund-timeout/)、[断点恢复](https://aliyun.github.io/ai-agent-handbook/challenges/02-resume/)、[记忆边界](https://aliyun.github.io/ai-agent-handbook/challenges/03-memory/)和[调用成本](https://aliyun.github.io/ai-agent-handbook/challenges/04-efficiency/)四个实验。修改处理逻辑，运行测试，观察结果有什么不同。 |
| 开发者调研 |长期从线下开发者沙龙汇总当下的Agent落地进程。 [2026 年 1—7 月开发者调研](https://aliyun.github.io/ai-agent-handbook/survey/archive/2026-original.html)和 [11 月开发者调研](https://aliyun.github.io/ai-agent-handbook/survey.html)。 |

[工程工具与技能](https://aliyun.github.io/ai-agent-handbook/#tools)正在筹备。也欢迎来玩一局[《智能体进化探险游戏》](https://aliyun.github.io/ai-agent-handbook/games/)，体验 Agent 如何从一次次尝试中改进。


## Agent 工程难题分布图

来自全球主流开源项目的开发者社区的 Agent 工程难题：

[![Agent 工程难题分布图。彩色等高线表示工程领域，圆点对应一道难题，金色菱形表示可以跨领域复用的检查项。](./public/handbook-atlas-2026.webp)](https://aliyun.github.io/ai-agent-handbook/problems/)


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


## 欢迎一起共建

如果你遇到了手册里还没有解答的问题，欢迎[提交 Issue](https://github.com/aliyun/ai-agent-handbook/issues/new)。写清楚当时想完成什么、实际发生了什么、如何复现，以及已经试过哪些办法。有可公开的日志、原始讨论或验证结果，也欢迎一并附上。

我们也欢迎通过 [Pull Request](https://github.com/aliyun/ai-agent-handbook/pulls) 补充企业实践、修订章节、改进图表、贡献测试或参与翻译。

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
