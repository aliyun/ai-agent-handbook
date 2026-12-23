# AI Agent Handbook

[中文](./README.md) | English

AI Agent Handbook is an open-source engineering guide for developers taking agents from prototypes to production. Read the white paper to learn the lifecycle, look up a symptom when something goes wrong, or run an experiment in your browser to test a change. Alibaba Cloud and the open-source community maintain the project together.

[Visit the English reading site](https://aliyun.github.io/ai-agent-handbook/en/) · [Give feedback](https://github.com/aliyun/ai-agent-handbook/issues)

Read offline: [English PDF](https://github.com/aliyun/ai-agent-handbook/releases/download/V1.0.0/AI-Agent-Handbook-EN-V1.0.0-20261210.pdf) · [Chinese PDF](https://github.com/aliyun/ai-agent-handbook/releases/download/V1.0.0/AI-Agent-Handbook-ZH-V1.0.0-20261210.pdf) · [Release notes](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0).

## Project map

| Area | Status | Where to start |
| --- | --- | --- |
| [Systematic Learning](https://aliyun.github.io/ai-agent-handbook/en/contents.html) | Available in English and Chinese | Read the white paper on architecture, building, runtime, governance, optimization, and enterprise practice. |
| [Engineering Problem Library](https://aliyun.github.io/ai-agent-handbook/problems/) | Newly launched · Chinese | Search by symptom, such as interrupted tasks or rising token usage. The initial index contains 50 questions with triage tips and chapter links; 5 have full answers. |
| Failure Case Library | Planned | Sanitized incident write-ups that explain what failed, how teams contained the impact, and how they verified their fixes. |
| [Online Engineering Labs](https://aliyun.github.io/ai-agent-handbook/challenges/) | Available in Chinese · formerly Code Challenges | Edit agent logic in your browser and run tests on four scenarios: refund timeouts, checkpoint recovery, memory scope, and call costs. |
| Engineering Tools & Skills | Planned | Reusable tools, templates, and agent skills for applying these methods to your own projects. |

[View the bilingual project diagram](./public/handbook-map.svg) · [Play the AgentLoop ocean game (Chinese)](https://aliyun.github.io/ai-agent-handbook/games/)

---

## 1. Background and Structure

In September 2025, we published the [AI-Native Application Architecture White Paper](https://developer.aliyun.com/ebook/8479). It examined the full DevOps lifecycle of AI-native applications—from architecture and technology choices to engineering practice, operations, and optimization—breaking down key concepts and difficult problems while offering possible approaches. As models and agent technologies have advanced rapidly, however, attention has shifted from building agents quickly to three new challenges:

- **Engineering:** Turn probabilistic intelligence into reliable productivity so agents can take on critical tasks.
- **Scaling:** Address stability, security, performance, and cost as agents move from isolated experiments to intelligent infrastructure that can be deployed at scale.
- **Organization:** Move beyond isolated agents and bring them into core business processes as part of an intelligent organization.

Last year's white paper can no longer fully address these needs.

We have therefore reworked its structure. With more up-to-date content, a greater share devoted to real-world practice, and a more community-driven approach, we hope to support enterprise technology selection and internal project planning. By maintaining the white paper as an open-source project, we aim to keep sharing emerging thinking and practical experience in AI-native application architecture.

## 2. Audience and Takeaways

This white paper is primarily for teams building and deploying enterprise agents. It can also support technology selection, architecture reviews, project proposals, and a shared vocabulary across organizations.

| Reader | Recommended sections | What you will gain |
| --- | --- | --- |
| Agent and AI application developers | Building, Runtime, Optimization | Engineering methods for harnesses, context, state, tools, sandboxes, trajectories, and evaluation. |
| Architects and platform engineers | Architecture, Runtime, Governance | An architecture spanning components, platform responsibilities, and the application lifecycle. |
| Technology and engineering leaders | Architecture, Governance, Practice | Criteria for application form, maturity, investment boundaries, and production risk. |
| Product and business leaders | Survey, Architecture, Practice | A way to identify suitable tasks, define human-agent responsibilities, and plan the path beyond pilots. |
| Security, quality, and operations teams | Runtime, Governance, Optimization | Approaches to observation, audit, authorization, release validation, evaluation, and root-cause analysis. |
| Researchers and ecosystem contributors | Entire white paper and Practice | First-hand enterprise problems, reusable abstractions, and open questions for further work. |

By the end, you should be able to:

- Choose the least complex agent architecture sufficient for the business goal, task uncertainty, and risk.
- Distinguish model limitations from harness and systems-engineering problems.
- Design tasks that can advance over time, recover from interruption, and finish based on verifiable evidence.
- Provide an execution environment, state, traffic management, permissions, observability, and cost controls.
- Build an improvement loop using traces, trajectories, golden datasets, and evaluation experiments.
- Apply these methods to software engineering, design, operations, enterprise IT, and customer-facing use cases.

## 3. Table of Contents

Read the full [English edition online](https://aliyun.github.io/ai-agent-handbook/en/contents.html), including all 30 chapters, both developer surveys and the practice topics. The source links below point to the Chinese Markdown files in this repository; the reading site provides corresponding English pages.

| Part | Directory | Chapters | Focus |
| --- | --- | --- | --- |
| [Preface](./00-preface/00-preface.md) | `00-preface/` | — | The white paper's structure and background. |
| [Putting Intelligence to Work: From Creating Intelligence to Using It Well](<./00-preface/智以致用：从造出智能，到用好智能.md>) | `00-preface/` | — | From intelligent capabilities to reliable delivery through multimodality, full-stack systems, and harness engineering. |
| [AI Agent Developer Survey Report (November 2026)](./00-preface/2026-agent-survey-report.md) | `00-preface/` | — | Enterprise development, production adoption, architecture choices, toolchains, governance, and evaluation. |
| [2026 Agent Developer Survey Report (January–July)](./00-preface/2026-original.md) | `00-preface/` | — | Survey data and analysis from January through July, retained for comparison. |
| [Architecture](./01-architecture/) | `01-architecture/` | 1–2 | Define the system, select an application form, assess maturity, and establish a reference architecture. |
| [Building](./02-build/) | `02-build/` | 3–6 | Organize tasks, information, and actions around the harness. |
| [Runtime](./03-run/) | `03-run/` | 7–12 | From reliable single-agent execution to asynchronous and distributed multi-agent systems. |
| [Governance](./04-governance/) | `04-governance/` | 13–16 | Make operations visible, behavior bounded, assets manageable, and release behavior testable. |
| [Optimization](./05-optimization/) | `05-optimization/` | 17–24 | Continuous improvement of both models and agents. |
| [Practice](./06-case-study/) | `06-case-study/` | 25–29, Jev topic, Personal Agent topic, FDE topic, Agent Usage Experience topic, and RSI topic | Enterprise cases, domain applications, agent infrastructure, structured decisions, Personal Agent observations, FDE engineering practices, agent usage experience, and RSI architecture selection and tuning (Chinese edition). |
| [Conclusion and Outlook](./07-conclusion/) | `07-conclusion/` | 30 | From Agentic Application to Agentic OS. |

## 4. Roadmap

We will continue to update the white paper, Problem Library, and online labs. The Failure Case Library and Engineering Tools & Skills are still in preparation. Planned work includes:

- **More answers and case studies:** Publish full answers to more common questions and use first-hand examples to explain trade-offs and failure modes.
- **Hands-on cloud experiences:** Create reproducible online exercises for sandboxes, runtimes, AI gateways, state storage, observability, and evaluation.
- **Deeper governance coverage:** Track enterprise needs in identity, prompt-injection defense, data egress, audit, asset registration, versioning, and pre-release simulation.
- **Stronger evaluation methods:** Expand coverage of task success rates, trajectory evaluation, LLM-as-Judge, golden datasets, bad-case regression, online experiments, and quality–cost trade-offs.
- **Ongoing technical updates:** Revisit conclusions as models, harnesses, protocols, runtimes, multi-agent systems, and Agentic OS evolve.

### Contributing

Developers, architects, researchers, enterprise teams, and product practitioners are welcome to contribute. You can open an Issue to report an error or suggest a topic; submit a Pull Request to improve a chapter, figure, or reference; share a sanitized case study or postmortem; or contribute reproducible code, cloud exercises, datasets, and experiments.

Please respect authorship and permission boundaries. Remove or obtain authorization for enterprise data, customer information, internal-system details, and security-sensitive material before contributing.

We welcome universities and other educational institutions to co-build an enterprise Agent curriculum. To discuss collaboration, contact max_0928 on WeChat and mention “curriculum collaboration.”

## 5. Contributors

Thanks to everyone who has helped with architecture, writing, case studies, and review.

| Contribution area | Contributors |
| --- | --- |
| Preface | Peng Ma |
| Developer Survey Report | Juan Ren, Chen Wang |
| Architecture | Chen Wang, Jun Liu, Lin Shen |
| Building | Jun Liu, Shengwei Pan, Chen Wang, jingzhao |
| Runtime | Qingjie Zhao, Shibo Li, Qingshan Lin, Xiaomeng Huang, Tianyi Zhang, Yuanxiao Zhao, Xiao Sun, Zhen Song, Qingda Hu, Zunfei Liu, Tong Zhu, Huafeng Yu, Xin Luo, Keqing Kong |
| Governance | Changjun Xiao, Yang Zhou, Lei Zhang, Fang Wang, Haibin Zhang, Shuyi Cheng, Ziming Liu, Zihao Rao, Yi Ren, Yong Yang, Shuo Wang, Xin Ma, Yuxuan Liu, Yi Yang |
| Optimization | Hanmeng Zhang, Shengrong Li, Yaning Wang, Jianyun Sun, Yunlei Ma, Zhen Wang, Qianyi Zheng, Hang Liu, Xin Chen, Kaisheng Gao |
| Practice | Tao Yang, Yan Zhu, Ailin Yu, Jun Hu, Jian Jiang, Tianyi Zhang, Bin Zhao, Yuanhang Zhou, Tian Zheng, Yi Ren, Chungang Zhou,Zikang Chen, Honglei Liu, Pengcheng Huang |
| Conclusion and Outlook | Yan Lin |
