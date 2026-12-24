import { answers } from "../problems/answers.mjs";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const repository = "https://github.com/aliyun/ai-agent-handbook";

export const parts = [
  {
    id: "architecture",
    dir: "01-architecture",
    title: "架构篇",
    english: "Architecture",
    range: "01—02",
    description: "建立共同语言，找到适合业务的 Agent 架构。",
    chapters: [1, 2],
  },
  {
    id: "build",
    dir: "02-build",
    guideSource: "02-build/README/README.md",
    title: "构建篇",
    english: "Build",
    range: "03—06",
    description: "以 Harness 为核心，组织任务、信息与行动。",
    chapters: [3, 4, 5, 6],
  },
  {
    id: "run",
    dir: "03-run",
    guideSource: "03-run/00 运行篇导读/运行篇导读.md",
    title: "运行篇",
    english: "Run",
    range: "07—12",
    description: "让任务跨越请求、进程和故障，持续可靠运行。",
    chapters: [7, 8, 9, 10, 11, 12],
  },
  {
    id: "governance",
    dir: "04-governance",
    title: "治理篇",
    english: "Govern",
    range: "13—16",
    description: "让行为可见、权限有界、资产可管理、质量可验证。",
    chapters: [13, 14, 15, 16],
  },
  {
    id: "optimization",
    dir: "05-optimization",
    guideSource: "05-optimization/00 调优篇导读/调优篇导读.md",
    title: "调优篇",
    english: "Optimize",
    range: "17—24",
    description: "从运行事实出发，建立评估与持续改进的闭环。",
    chapters: [17, 18, 19, 20, 21, 22, 23, 24],
  },
  {
    id: "cases",
    dir: "06-case-study",
    title: "实践篇",
    english: "Practice",
    range: "25—29",
    description: "走进企业一线，在真实场景中理解工程取舍。",
    chapters: [25, 26, 27, 28, 29],
  },
  {
    id: "outlook",
    dir: "07-conclusion",
    title: "总结与展望",
    english: "Outlook",
    range: "30",
    description: "从 Agentic Application 走向 Agentic OS。",
    chapters: [30],
  },
];

// Numbered chapters made of several articles: a landing page keeps the original
// chapter URL, and each article gets a stable slug under it.
const chapterGroups = [
  {
    chapter: 3,
    landing: "website/chapter-03.md",
    articles: [
      ["overview", "01 Harness 的主流构建方式和责任边界综述"],
      ["harness-practice", "02 缰绳握在人手里：Agent Harness 标准化后，工程师还要握住什么？"],
    ],
  },
  {
    chapter: 9,
    landing: "website/chapter-09.md",
    articles: [
      ["overview", "01 AI 网关与统一流量治理综述"],
      ["intelligent-routing", "02 智能路由：如何利用便宜模型提升智价比"],
      ["hiroute-coding-practice", "03 把主力模型用在刀刃上"],
    ],
  },
  {
    chapter: 10,
    landing: "website/chapter-10.md",
    articles: [
      ["overview", "01 Agent 异步任务与自动化流程综述"],
      ["durable-harness-always-on", "02 近期开源的 Durable Harness 对 Always-on 有什么帮助？"],
      ["durable-agent", "03 Durable Agent 详解：如何让 Agent 在云端长期稳定运行"],
      ["agentscope-durable", "04 AgentScope Durable 详解"],
      ["super-agent", "05 Super-agent 架构在企业级分布式场景下的实践"],
    ],
  },
  {
    chapter: 17,
    landing: "website/chapter-17.md",
    articles: [
      ["overview", "01 模型调优综述"],
      ["inference", "02 深入浅出推理框架"],
    ],
  },
  {
    chapter: 18,
    landing: "website/chapter-18.md",
    articles: [
      ["overview", "01 Agent 调优总览"],
      ["flywheel-platform", "02 Agent 数据飞轮平台的选型和实践"],
      ["agentloop-overview", "03 AgentLoop 数据飞轮实践（一）：总览，让 Agent 持续调优的闭环"],
      ["agentloop-ingestion", "04 AgentLoop 数据飞轮实践（二）：数据接入，四种方式把 Agent 连进 AgentLoop"],
      ["agentloop-evaluation", "05 AgentLoop 数据飞轮实践（三）：评估，从黄金指标到 Rubric"],
      ["agentloop-experiment", "06 AgentLoop 数据飞轮实践（四）：实验，回测、离线实验平台与题目级 Rubric"],
      ["agentloop-experience", "07 AgentLoop 数据飞轮实践（五）：经验自进化，自动挖掘经验资产，消融实验验证真实收益"],
    ],
  },
];

// Stable public slugs are independent of Chinese filenames and editorial titles.
const caseGroups = [
  {
    chapter: 25,
    title: "研发效能",
    cases: [
      ["abaci", "智能体：面向内核补丁"],
      ["kitta", "智能体：增强 Code Review"],
      ["patchpilot", "智能体：提升内核补丁"],
      ["aiops-agent-evaluation", "智能体：运维领域"],
      ["customer-support", "智能体：解放日常答疑琐事"],
      ["agentmate-managed", "智能体：自持 Agent 快速接入外部协作，Agent 的纳管实践"],
      ["agent-memory", "智能体：给数字员工装上长期记忆，Agent Memory 系统的落地实践"],
      ["agentic-soc-organization", "组织协作：Agentic SOC"],
      ["polardb-x", "组织协作：数据库领域"],
      ["cloud-communications", "组织协作：云通信领域"],
      ["engineering-team", "组织协作：多 Agent 组成研发小队"],
      ["autowonder", "组织协作：AutoWonder 如何围绕工作项组织研发交付"],
    ],
  },
  {
    chapter: 26,
    title: "设计工程",
    cases: [
      ["genui", "GenUI"],
      ["vibe-designing", "Vibe Designing"],
    ],
  },
  {
    chapter: 27,
    title: "运维、安全与企业 IT",
    cases: [
      ["geely", "吉利汽车"],
      ["tastien", "塔斯汀"],
      ["chanjet", "畅捷通"],
    ],
  },
  {
    chapter: 28,
    title: "客户、销售与运营",
    cases: [
      ["minimax", "MiniMax"],
      ["shinewing", "会计师事务所"],
      ["bilibili", "哔哩哔哩"],
      ["topsports", "从单点探索"],
    ],
  },
];

export const readSource = (source) =>
  readFileSync(path.join(root, source), "utf8");
export const normalizeTitle = (title) => title.replace(/\s+/g, " ").trim();
export const titleOf = (source) =>
  normalizeTitle(
    readSource(source).match(/^#\s+(.+)$/m)?.[1] ||
      path.basename(source, ".md"),
  );
export const hrefOf = (route) =>
  "/" +
  (route.endsWith("/index")
    ? route.slice(0, -5)
    : route === "index"
      ? ""
      : route + ".html");
function exactlyOne(items, context) {
  if (items.length !== 1)
    throw new Error(
      `Expected one source for ${context}, found ${items.length}`,
    );
  return items[0];
}
function page(source, route, extra = {}) {
  return {
    source,
    route,
    href: hrefOf(route),
    title: titleOf(source),
    ...extra,
  };
}

export const readingOrder = [
  page("00-preface/00-preface.md", "preface", { part: "开始阅读" }),
  page("00-preface/智以致用：从造出智能，到用好智能.md", "preface/putting-intelligence-to-work", {
    part: "开始阅读",
  }),
  page("00-preface/2026-agent-survey-report.md", "survey", { part: "开始阅读" }),
  page("00-preface/2026-original.md", "survey/archive/2026-original", { part: "开始阅读" }),
];

for (const part of parts) {
  const files = readdirSync(path.join(root, part.dir));
  const guide = files.find((f) => f === "README.md" || f.endsWith("篇导读.md"));
  part.guide = page(
    part.guideSource || (guide ? `${part.dir}/${guide}` : "website/outlook.md"),
    `${part.id}/index`,
    { part: part.title, isGuide: true },
  );
  if (part.guideSource && path.posix.dirname(part.guideSource) !== part.dir)
    part.guide.sourceDirectory = path.posix.dirname(part.guideSource);
  part.href = part.guide.href;
  part.pages = [];
  readingOrder.push(part.guide);
  for (const number of part.chapters) {
    const group = caseGroups.find((g) => g.chapter === number);
    const articleGroup = chapterGroups.find((g) => g.chapter === number);
    let chapter;
    if (articleGroup) {
      const route = `${part.id}/chapter-${String(number).padStart(2, "0")}`;
      chapter = page(articleGroup.landing, route, {
        chapter: number,
        part: part.title,
      });
      const dir = exactlyOne(
        files.filter(
          (f) => !f.endsWith(".md") && new RegExp(`^第\\s*0*${number}\\s*章`).test(f),
        ),
        `chapter ${number} directory`,
      );
      const articles = readdirSync(path.join(root, part.dir, dir)).filter((f) =>
        f.endsWith(".md"),
      );
      chapter.children = articleGroup.articles.map(([slug, prefix]) =>
        page(
          `${part.dir}/${dir}/${exactlyOne(
            articles.filter((f) => f.startsWith(prefix)),
            prefix,
          )}`,
          `${route}/${slug}`,
          { chapter: number, part: part.title },
        ),
      );
      chapter.sourceDirectory = `${part.dir}/${dir}`;
    } else if (group) {
      chapter = page(
        `website/case-${number}.md`,
        `cases/chapter-${number}/index`,
        { chapter: number, part: part.title },
      );
      const dir = exactlyOne(
        files.filter((f) => new RegExp(`^第\\s*0*${number}\\s*章`).test(f)),
        `case chapter ${number}`,
      );
      const cases = readdirSync(path.join(root, part.dir, dir)).filter((f) =>
        f.endsWith(".md"),
      );
      chapter.children = group.cases.map(([slug, prefix]) => {
        const file = exactlyOne(
          cases.filter((f) => f.startsWith(prefix)),
          prefix,
        );
        return page(
          `${part.dir}/${dir}/${file}`,
          `cases/chapter-${number}/${slug}`,
          { chapter: number, part: part.title, isCase: true },
        );
      });
      chapter.sourceDirectory = `${part.dir}/${dir}`;
    } else {
      const entry = exactlyOne(
        files.filter((f) => new RegExp(`^第\\s*0*${number}\\s*章`).test(f)),
        `chapter ${number}`,
      );
      let source = `${part.dir}/${entry}`;
      const isDirectory = statSync(path.join(root, source)).isDirectory();
      if (isDirectory) {
        const file = exactlyOne(
          readdirSync(path.join(root, source)).filter((f) => f.endsWith(".md")),
          `chapter ${number} article`,
        );
        source += `/${file}`;
      }
      chapter = page(
        source,
        `${part.id}/chapter-${String(number).padStart(2, "0")}`,
        { chapter: number, part: part.title },
      );
      if (isDirectory) chapter.sourceDirectory = `${part.dir}/${entry}`;
    }
    part.pages.push(chapter);
    readingOrder.push(chapter, ...(chapter.children || []));
  }
  if (part.id === "cases") {
    const topic = page("website/case-jev.md", "cases/jev/index", {
      chapter: "jev",
      part: part.title,
    });
    topic.children = [
      page(
        "06-case-study/决策模型专题/综述：深度解析 Jev 模型，如何快速做结构化决策.md",
        "cases/jev/deep-dive",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/决策模型接入高代码框架：开发框架：AgentScope + Jev.md",
        "cases/jev/harness-decisions",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/基于Jev 范式决策模型，构建智能工单分诊助手.md",
        "cases/jev/agentcore-ticket-triage",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/Jev 模型智能路由实践.md",
        "cases/jev/hiroute",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/日常留在本地，难了再上云：本地 Qwen3.8-27B + d3 决策模型 + 云端 Qwen4-Max.md",
        "cases/jev/hiroute-local-d3",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/决策模型实践：自动化评测.md",
        "cases/jev/decision-model-evals",
        { chapter: "jev", part: part.title },
      ),
      page(
        "06-case-study/决策模型专题/AgenticOps 决策模型的能力实测.md",
        "cases/jev/agenticops-decision-models",
        { chapter: "jev", part: part.title },
      ),
    ];
    topic.sourceDirectory = "06-case-study/决策模型专题";
    part.pages.push(topic);
    readingOrder.push(topic, ...topic.children);

    const personalAgent = page(
      "website/case-personal-agent.md",
      "cases/personal-agent/index",
      { chapter: "personal-agent", part: part.title },
    );
    personalAgent.children = [
      page(
        "06-case-study/Personal Agent 专题/Personal Agent 产品技术与商业观察.md",
        "cases/personal-agent/observations",
        { chapter: "personal-agent", part: part.title },
      ),
      page(
        "06-case-study/Personal Agent 专题/从 Personal Agent 到企业智能体：AgentScope 的 Agent as a Service 架构.md",
        "cases/personal-agent/agentscope-aaas",
        { chapter: "personal-agent", part: part.title },
      ),
      page(
        "06-case-study/Personal Agent 专题/关于DeepSeek的SuperAgent，以及我们的实践.md",
        "cases/personal-agent/deepseek-superagent",
        { chapter: "personal-agent", part: part.title },
      ),
    ];
    personalAgent.sourceDirectory = "06-case-study/Personal Agent 专题";
    part.pages.push(personalAgent);
    readingOrder.push(personalAgent, ...personalAgent.children);

    const fde = page("website/case-fde.md", "cases/fde/index", {
      chapter: "fde",
      part: part.title,
    });
    fde.children = [
      page(
        "06-case-study/FDE 专题/AI Coding 全生命周期的企业级FDE工程实践.md",
        "cases/fde/ai-coding-lifecycle",
        { chapter: "fde", part: part.title },
      ),
    ];
    fde.sourceDirectory = "06-case-study/FDE 专题";
    part.pages.push(fde);
    readingOrder.push(fde, ...fde.children);

    const agentUsageExperience = page("website/case-agent-usage-experience.md", "cases/agent-usage-experience/index", {
      chapter: "agent-usage-experience",
      part: part.title,
    });
    agentUsageExperience.children = [
      page(
        "06-case-study/Agent 使用经验专题/可读性 vs 准确性：深度解析 Agent 输出越来越“抽象”的成因、代价与解法.md",
        "cases/agent-usage-experience/output-readability",
        { chapter: "agent-usage-experience", part: part.title },
      ),
    ];
    agentUsageExperience.sourceDirectory = "06-case-study/Agent 使用经验专题";
    part.pages.push(agentUsageExperience);
    readingOrder.push(agentUsageExperience, ...agentUsageExperience.children);

    const rsi = page("website/case-rsi.md", "cases/rsi/index", {
      chapter: "rsi",
      part: part.title,
    });
    rsi.children = [
      page(
        "06-case-study/RSI 专题/RSI 时代下 Agent 架构选型与调优的思考、经验、方法论.md",
        "cases/rsi/architecture-tuning",
        { chapter: "rsi", part: part.title },
      ),
    ];
    rsi.sourceDirectory = "06-case-study/RSI 专题";
    part.pages.push(rsi);
    readingOrder.push(rsi, ...rsi.children);
  }
}

export const problemReadingOrder = Object.keys(answers).sort().map(problemId => {
  const { slug } = answers[problemId];
  return page(`problems/${slug}.md`, `problems/${slug}`, { problemId });
});
const problemPages = [
  page("problems/index.md", "problems/index", { title: "工程问题库" }),
  ...problemReadingOrder,
];

const englishProblemPages = problemPages.map(p => page("en/" + p.source, "en/" + p.route, {
  locale: "en",
  originalSource: p.source,
  originalHref: p.href,
  ...(p.problemId ? { problemId: p.problemId } : { title: "Engineering Problem Library" }),
}));
export const englishProblemReadingOrder = englishProblemPages.filter(p => p.problemId);

const catalog = JSON.parse(readSource("problems/catalog.json"));
const englishCatalog = JSON.parse(readSource("problems/catalog-en.json"));
function makeProblemSidebar(problemPages, labels, title, indexTitle) {
  const problemById = new Map(problemPages.filter(p => p.problemId).map(p => [p.problemId, p]));
  return [
    { text: title, items: [{ text: indexTitle, link: problemPages[0].href }] },
    ...catalog.topics.map(({ name }) => ({
      text: labels[name] ?? name,
      collapsed: true,
      items: catalog.questions.filter(q => q.topic === name).map(({ id }) => {
        const p = problemById.get(id);
        return { text: `${id} · ${p.title}`, link: p.href };
      }),
    })),
  ];
}
export const problemSidebar = makeProblemSidebar(problemPages, {}, "工程问题库", "问题索引");
export const englishProblemSidebar = makeProblemSidebar(englishProblemPages, englishCatalog.topics, "Engineering Problem Library", "Problem index");

export const extraPages = [
  ...problemPages,
  ...englishProblemPages,
  page("website/index.md", "index", { title: "从模型能力到可靠的 Agent 系统" }),
  page("website/contents.md", "contents"),
  page("website/reading-guide.md", "reading-guide"),
  page("README.md", "about"),
  page("en/about.md", "en/about", { title: "AI Agent Handbook", originalSource: "README_EN.md" }),
  page("en/index.md", "en/index", { title: "From Model Capabilities to Reliable Agent Systems" }),
  page("en/contents.md", "en/contents"),
  page("en/reading-guide.md", "en/reading-guide"),
  page("en/run/chapter-10/durable-harness-always-on.md", "en/run/chapter-10/durable-harness-always-on", {
    locale: "en",
    originalSource: "03-run/第 10 章　Agent 异步任务与自动化流程/02 近期开源的 Durable Harness 对 Always-on 有什么帮助？.md",
    chapter: 10,
    translationPending: true,
  }),
];
for (const pending of readingOrder.filter(p => p.chapter === "rsi")) {
  extraPages.push(page("en/" + pending.route + ".md", "en/" + pending.route, {
    locale: "en",
    originalSource: pending.source,
    chapter: "rsi",
    translationPending: true,
  }));
}
export const englishSnapshot = JSON.parse(readFileSync(path.join(root, "en/book.json"), "utf8"));
export const englishReadingOrder = englishSnapshot.pages.map(record => page(record.source, record.route, { ...record, locale: "en" }));
const englishByOriginalHref = new Map(englishReadingOrder.map(p => [p.originalHref, p]));
const englishProblemByOriginalHref = new Map(englishProblemPages.map(p => [p.originalHref, p]));
export const pages = [...readingOrder, ...extraPages, ...englishReadingOrder];
export const bySource = new Map(pages.map((p) => [p.source, p]));
export const byRoute = new Map(pages.map((p) => [p.route + ".md", p]));
export const directoryPages = new Map(parts.map((p) => [p.dir, p.guide]));
directoryPages.set("00-preface", readingOrder[0]);
for (const p of readingOrder)
  if (p.sourceDirectory) directoryPages.set(p.sourceDirectory, p);

export const sidebar = [
  {
    text: "开始阅读",
    items: [
      { text: "阅读指南", link: "/reading-guide.html" },
      ...readingOrder.filter((p) => p.part === "开始阅读").map((p) => ({ text: p.title, link: p.href })),
    ],
  },
  ...parts.map((part) => ({
    text: part.title,
    collapsed: part.id !== "architecture",
    items: [
      { text: "本篇导读", link: part.href },
      ...part.pages.map((p) => ({
        text: p.title,
        link: p.href,
        ...(p.children
          ? {
              collapsed: true,
              items: p.children.map((c) => ({ text: c.title, link: c.href })),
            }
          : {}),
      })),
    ],
  })),
];

const englishPartNames = {
  architecture: "Architecture", build: "Building", run: "Runtime",
  governance: "Governance", optimization: "Optimization", cases: "Practice",
  outlook: "Conclusion and Outlook",
};
const englishPartDescriptions = {
  architecture: "Establish a shared vocabulary and choose an Agent architecture suited to the business.",
  build: "Organize tasks, information and actions around the harness.",
  run: "Keep tasks running reliably across requests, processes and failures.",
  governance: "Make behavior observable, permissions bounded and quality verifiable.",
  optimization: "Build evaluation and continuous improvement on evidence from real executions.",
  cases: "Understand engineering trade-offs through first-hand enterprise practice.",
  outlook: "Explore the path from Agentic Application to Agentic OS.",
};
function translateSidebar(item) {
  if (item.link && item.link !== "/reading-guide.html" && !englishByOriginalHref.has(item.link)) return null;
  const translated = englishByOriginalHref.get(item.link);
  const text = translated?.title || ({ "开始阅读": "Getting Started", "阅读指南": "Reading Guide", "本篇导读": "Part Overview" })[item.text] ||
    englishPartNames[parts.find(part => part.title === item.text)?.id] || item.text;
  return { ...item, text, ...(item.link ? { link: "/en" + item.link } : {}),
    ...(item.items ? { items: item.items.map(translateSidebar).filter(Boolean) } : {}) };
}
export const englishSidebar = sidebar.map(translateSidebar).filter(Boolean);

export function getPage(relativePath) {
  return bySource.get(relativePath) || byRoute.get(relativePath);
}

// Keep cross-references in English when the linked page and section both exist.
// A chapter or section absent from the published English snapshot stays in Chinese.
export function resolveEnglishProblemLink(url, source) {
  const resolved = resolveBookLink(url, source);
  if (!resolved?.startsWith("/") || resolved.startsWith("//")) return resolved;
  const boundary = resolved.search(/[?#]/);
  const href = boundary < 0 ? resolved : resolved.slice(0, boundary);
  const suffix = boundary < 0 ? "" : resolved.slice(boundary);
  const problem = englishProblemByOriginalHref.get(href);
  if (problem) return problem.href + suffix;
  const chapter = englishByOriginalHref.get(href);
  if (!chapter) return resolved;
  const hash = suffix.indexOf("#");
  if (hash >= 0) {
    let anchor;
    try { anchor = decodeURIComponent(suffix.slice(hash + 1)); } catch { return resolved; }
    if (!chapter.headers?.some(heading => heading.slug === anchor)) return resolved;
  }
  return chapter.href + suffix;
}

export function resolveBookLink(url, source) {
  if (!url || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return url;
  const split = url.search(/[?#]/);
  const pathname = split < 0 ? url : url.slice(0, split);
  const suffix = split < 0 ? "" : url.slice(split);
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return url;
  }
  const resolved = path.posix
    .normalize(
      decoded.startsWith("/")
        ? decoded.slice(1)
        : path.posix.join(path.posix.dirname(source), decoded),
    )
    .replace(/\/$/, "");
  if (resolved === "README_EN.md") return "/en/about.html" + suffix;
  const target = bySource.get(resolved) || directoryPages.get(resolved);
  if (target) {
    const englishSource = bySource.get(source)?.locale === "en" || source === "README_EN.md";
    const translated = englishSource && target.source !== "README.md" ? englishByOriginalHref.get(target.href) : null;
    return (translated?.href || target.href) + suffix;
  }
  if (resolved.startsWith("assets/"))
    return "/" + resolved.split("/").map(encodeURIComponent).join("/") + suffix;
  // Relative GitHub README links can also refer to files served from the site root.
  if (resolved.startsWith("public/"))
    return "/" + resolved.slice("public/".length).split("/").map(encodeURIComponent).join("/") + suffix;
  return url;
}

export function publicBookData() {
  const publicPage = ({ title, href, chapter, children }) => ({
    title,
    href,
    chapter,
    ...(children ? { children: children.map(publicPage) } : {}),
  });
  return {
    parts: parts.map((p) => ({
      id: p.id,
      title: p.title,
      english: p.english,
      range: p.range,
      description: p.description,
      href: p.href,
      pages: p.pages.map(publicPage),
    })),
    chapterCount: parts.reduce((n, p) => n + p.chapters.length, 0),
    caseCount: readingOrder.filter((p) => p.isCase).length,
    english: {
      parts: parts.map(part => ({
        id: part.id, title: englishPartNames[part.id], english: part.english,
        range: part.range, description: englishPartDescriptions[part.id], href: "/en" + part.href,
        pages: part.pages.map(function englishPage(page) {
          const translated = englishByOriginalHref.get(page.href);
          if (!translated) return null;
          return { title: translated.title, href: translated.href, chapter: page.chapter,
            ...(page.children ? { children: page.children.map(englishPage).filter(Boolean) } : {}) };
        }).filter(Boolean),
      })),
      chapterCount: parts.reduce((n, p) => n + p.chapters.length, 0),
      caseCount: readingOrder.filter(p => p.isCase).length,
    },
  };
}
