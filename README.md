# AI Agent Handbook

中文 | [English](./README_EN.md)

**从模型到可靠的 Agent 系统**

这是一本由阿里云和社区共同维护的 Agent 工程手册。既有教程，可用于体系化的学习；也有实践，汇集企业生产中的常见难题。每周更新，不断篇。

[在线阅读](https://aliyun.github.io/ai-agent-handbook/) · [下载中英文 PDF](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0)

[![AI Agent Handbook 项目架构。以工程手册为中心，连接教程、工程难题库、在线实验和筹备中的工具与技能。](https://aliyun.github.io/ai-agent-handbook/handbook-guide-tutorials-2026.png)](https://aliyun.github.io/ai-agent-handbook/)

## 项目简介

| 模块 | 描述 |
| --- | --- |
| 📚 [教程](https://aliyun.github.io/ai-agent-handbook/reading-guide.html) | 涵盖 Agent 架构、构建、运行、治理和调优整个生命周期。 |
|💯 [工程难题库](https://aliyun.github.io/ai-agent-handbook/problems/)  | 从全球主流开源项目和开发者社区，采集有共性、可验证的工程难题。 |
|🧪 [工程实验](https://aliyun.github.io/ai-agent-handbook/challenges/) | 修改 Agent 的处理逻辑，运行测试并查看执行结果，验证改动能否通过不同场景。 |
|🕹️ [《智能体进化探险游戏》](https://aliyun.github.io/ai-agent-handbook/games/) |3分钟一局，谁玩谁解压。 |
|🏭 [实践案例](https://aliyun.github.io/ai-agent-handbook/cases/) | 汇总了阿里云自身和云上客户的实践经验。 |
|🧰 [工具与技能](https://aliyun.github.io/ai-agent-handbook/#tools) |筹备中。|


## 教程目录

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

## 工程难题库

来自全球主流开源项目的开发者社区的 Agent 工程难题：

[![Agent 工程难题分布图。彩色等高线表示工程领域，圆点对应一道难题，金色菱形表示可以跨领域复用的检查项。](./public/handbook-atlas-2026.webp)](https://aliyun.github.io/ai-agent-handbook/problems/)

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
