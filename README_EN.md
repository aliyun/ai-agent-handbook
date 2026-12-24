# AI Agent Handbook

[中文](./README.md) | English

AI Agent Handbook is an open-source engineering guide for developers taking agents from prototypes to production. Alibaba Cloud and the community maintain it together. Read the white paper for a structured introduction, look up a symptom in the Engineering Problem Library, or test a fix in your browser.

[Read online in English](https://aliyun.github.io/ai-agent-handbook/en/) · [Download the English and Chinese PDFs](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0)

## Project Architecture

![The five areas of AI Agent Handbook: Systematic Learning, Engineering Problem Library, Failure Case Library, Online Engineering Labs, and Engineering Tools & Skills. Feedback from real engineering work informs future updates.](./public/handbook-map.svg)

| Area | Status | Where to start |
| --- | --- | --- |
| [Systematic Learning](https://aliyun.github.io/ai-agent-handbook/en/contents.html) | Available | Learn how to build reliable agent systems, from architecture and building through runtime, governance, optimization, and enterprise practice. |
| [Engineering Problem Library](https://aliyun.github.io/ai-agent-handbook/problems/) | Available · Chinese only | Browse 50 questions in 12 categories by symptom, question ID, project, or source. Every question includes a full answer and a way to verify the fix. Selected answers also include interactive labs, runnable regression tests, or checklists. |
| Failure Case Library | Planned | Redacted incident reviews that explain what went wrong, how teams contained the impact, and how they verified the fix. |
| [Online Engineering Labs](https://aliyun.github.io/ai-agent-handbook/challenges/) | Available · Chinese only | Edit agent logic in your browser, run tests, and inspect the results. The four labs cover refund timeouts, checkpoint recovery, memory scope, and call costs. |
| Engineering Tools & Skills | Planned | Reusable tools, templates, and agent skills to help you apply these methods in your own projects. |

[Play Underwater World (Chinese)](https://aliyun.github.io/ai-agent-handbook/games/) — a quick break, about three minutes per round.

---

## 1. Project Background

In September 2025, we published the [AI-Native Application Architecture White Paper](https://developer.aliyun.com/ebook/8479). It examined the full DevOps lifecycle of AI-native applications—from architecture and technology choices to engineering practice, operations, and optimization—breaking down key concepts and difficult problems while offering possible approaches. As models and agent technologies have advanced rapidly, however, attention has shifted from building agents quickly to three new challenges:

- **Engineering:** Turn probabilistic intelligence into reliable productivity so agents can take on critical tasks.
- **Scaling:** Address stability, security, performance, and cost as agents move from isolated experiments to intelligent infrastructure that can be deployed at scale.
- **Organization:** Move beyond isolated agents and bring them into core business processes as part of an intelligent organization.

The 2025 white paper could not fully address these needs. We reworked its structure and began maintaining it as an open-source project. With current material, more real-world examples, and community contributions, the handbook helps enterprise teams choose technologies and plan projects while documenting new approaches to AI-native application architecture.

## 2. How to Use the Handbook

If you are building an enterprise agent for the first time, start with the white paper's [Architecture](https://aliyun.github.io/ai-agent-handbook/en/architecture/) and [Building](https://aliyun.github.io/ai-agent-handbook/en/build/) parts. If you already have a project, look up a specific symptom in the Problem Library, then follow its chapter links to understand the underlying mechanism. When a matching lab is available, use it to test your approach.

The project continues to publish engineering write-ups after human review. You can read the relevant chapters and answers directly or add them to your agent's knowledge base for on-demand retrieval.

## 3. Table of Contents

The titles link to the English reading site. The source directories contain the Chinese Markdown files. Some newer material is available only in Chinese.

| Part | Source directory | Chapters | Focus |
| --- | --- | --- | --- |
| [Preface](https://aliyun.github.io/ai-agent-handbook/en/preface.html) | [`00-preface/`](./00-preface/) | — | The white paper's structure and background. |
| [Putting Intelligence to Work: From Creating Intelligence to Using It Well](https://aliyun.github.io/ai-agent-handbook/en/preface/putting-intelligence-to-work.html) | [`00-preface/`](./00-preface/) | — | From model capabilities to reliable delivery at scale through multimodality, full-stack systems, and harness engineering. |
| [AI Agent Developer Survey Report (November 2026)](https://aliyun.github.io/ai-agent-handbook/en/survey.html) | [`00-preface/`](./00-preface/) | — | Enterprise agent development, production adoption, architecture choices, toolchains, governance, and evaluation. |
| [2026 Agent Developer Survey Report (January–July)](https://aliyun.github.io/ai-agent-handbook/en/survey/archive/2026-original.html) | [`00-preface/`](./00-preface/) | — | Survey data and analysis from January through July, retained for comparison. |
| [Architecture](https://aliyun.github.io/ai-agent-handbook/en/architecture/) | [`01-architecture/`](./01-architecture/) | 1–2 | Define the system's core objects, identify the application form and maturity level, and establish a reference architecture. |
| [Building](https://aliyun.github.io/ai-agent-handbook/en/build/) | [`02-build/`](./02-build/) | 3–6 | Organize tasks, information, and actions around the harness. |
| [Runtime](https://aliyun.github.io/ai-agent-handbook/en/run/) | [`03-run/`](./03-run/) | 7–12 | Extend reliable single-agent execution to asynchronous workflows, multi-agent systems, and distributed communication. |
| [Governance](https://aliyun.github.io/ai-agent-handbook/en/governance/) | [`04-governance/`](./04-governance/) | 13–16 | Observe execution, set boundaries on behavior, manage assets, and verify behavior before release. |
| [Optimization](https://aliyun.github.io/ai-agent-handbook/en/optimization/) | [`05-optimization/`](./05-optimization/) | 17–24 | Build continuous improvement loops for both models and agents. |
| [Practice](https://aliyun.github.io/ai-agent-handbook/en/cases/) | [`06-case-study/`](./06-case-study/) | 25–29, plus special topics on Decision Models, Personal Agents, FDE, Agent Usage Experience, and [RSI (Chinese only)](https://aliyun.github.io/ai-agent-handbook/cases/rsi/) | Enterprise cases, domain applications, emerging agent infrastructure, structured decision-making, Personal Agent observations, FDE engineering practices, agent usage experience, and RSI architecture selection and tuning. |
| [Conclusion and Outlook](https://aliyun.github.io/ai-agent-handbook/en/outlook/) | [`07-conclusion/`](./07-conclusion/) | 30 | From agentic applications to an Agentic OS. |

## 4. Roadmap

We will continue to update the white paper, Engineering Problem Library, and Online Engineering Labs. The Failure Case Library and Engineering Tools & Skills are still in preparation. Our next priorities are:

- **More answers and case studies:** Publish full answers to more common engineering questions and use first-hand examples to explain architectural trade-offs and failure modes.
- **Hands-on cloud exercises:** Design reproducible exercises that let readers test sandboxes, runtimes, AI gateways, state storage, observability, and evaluation using cloud resources.
- **Deeper governance coverage:** Address enterprise needs around identity and permissions, prompt-injection defense, data egress, auditing, asset registration, version governance, and pre-release simulation.
- **More evaluation methods and examples:** Cover task success rates, trajectory evaluation, LLM-as-a-judge, golden datasets, regression tests based on known failures, online experiments, and cost–quality trade-offs.
- **Ongoing technical updates:** Track advances in models, harnesses, protocols, runtimes, multi-agent systems, and agentic operating systems, and revise guidance that no longer applies.

### Contributing

We welcome contributions from developers, architects, researchers, enterprise engineering teams, and product practitioners. You can:

- [Open an issue](https://github.com/aliyun/ai-agent-handbook/issues) to report a factual error, ambiguous terminology, or a broken link, or to suggest a topic.
- [Submit a pull request](https://github.com/aliyun/ai-agent-handbook/pulls) to improve a chapter, correct content, refine figures, or add references.
- Share sanitized engineering practices, incident postmortems, evaluation methods, or architectural trade-offs.
- Contribute reproducible code, hands-on cloud walkthroughs, datasets, or experiment designs.
- Help standardize terminology, review technical content and case studies, or translate material.

Respect authorship and licensing. Before submitting material involving enterprise data, customer information, internal systems, or security-sensitive details, remove sensitive information as needed and confirm you have permission to share what remains.

We welcome universities and other educational institutions to help develop an enterprise agent curriculum. To discuss collaboration, contact `max_0928` on WeChat and mention “curriculum collaboration” (共建).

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
| Practice | Tao Yang, Yan Zhu, Ailin Yu, Jun Hu, Jian Jiang, Tianyi Zhang, Bin Zhao, Yuanhang Zhou, Tian Zheng, Yi Ren, Chungang Zhou, Zikang Chen, Honglei Liu, Pengcheng Huang |
| Conclusion and Outlook | Yan Lin |
