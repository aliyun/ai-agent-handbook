# AI Agent Handbook

[中文](./README.md) | English

**From models to reliable agent systems**

An agent engineering handbook maintained by Alibaba Cloud and the community. Follow structured tutorials and learn from problems teams face when running agents in production. We publish updates every week.

[Read online in English](https://aliyun.github.io/ai-agent-handbook/en/) · [Download the English and Chinese PDFs](https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0)

[![AI Agent Handbook project map (Chinese labels): the handbook connects tutorials, the Engineering Problem Library, online labs, and the planned Toolkit & Skills.](https://aliyun.github.io/ai-agent-handbook/handbook-guide-tutorials-2026.png)](https://aliyun.github.io/ai-agent-handbook/en/)

## Project Overview

| Module | Description |
| --- | --- |
| [Tutorials](https://aliyun.github.io/ai-agent-handbook/en/reading-guide.html) | Covers the full agent lifecycle: architecture, building, runtime, governance, and optimization. |
| [Engineering Problem Library](https://aliyun.github.io/ai-agent-handbook/en/problems/) | Recurring, verifiable engineering problems from widely used open-source projects and developer communities around the world. |
| [Engineering Labs (in Chinese)](https://aliyun.github.io/ai-agent-handbook/challenges/) | Edit the agent logic, run tests, and see whether your changes work across different scenarios. |
| [Agent Evolution Adventure](https://aliyun.github.io/ai-agent-handbook/games/?lang=en) | Unwind with a three-minute round. |
| [Case Studies](https://aliyun.github.io/ai-agent-handbook/en/cases/) | Lessons from Alibaba Cloud's own teams and customers. |
| [Toolkit & Skills](https://aliyun.github.io/ai-agent-handbook/en/#tools) | In development. |

## Tutorial Contents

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

## Engineering Problem Library

Explore agent engineering problems reported by developers working with widely used open-source projects around the world. Select the map to open the English library.

[![Agent engineering problem map: colored contours mark engineering domains, dots represent individual problems, and gold diamonds represent checks that apply across domains.](./public/handbook-atlas-2026.webp)](https://aliyun.github.io/ai-agent-handbook/en/problems/)

## Contributing

If you run into a problem the handbook does not cover, [open an issue](https://github.com/aliyun/ai-agent-handbook/issues/new). Tell us what you were trying to do, what happened, how to reproduce it, and what you have already tried. Include any logs, original discussions, or test results you are allowed to share.

We also welcome [pull requests](https://github.com/aliyun/ai-agent-handbook/pulls) that add case studies, revise chapters, improve diagrams, contribute tests, or help with translation.

Respect authorship and licensing. Before submitting material involving enterprise data, customer information, internal systems, or security-sensitive details, remove sensitive information and confirm you have permission to share what remains.

We welcome universities and other educational institutions to help develop courses on enterprise agents. To discuss collaboration, contact `max_0928` on WeChat and mention “curriculum collaboration” (共建).

## Contributors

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
