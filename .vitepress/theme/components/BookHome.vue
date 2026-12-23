<script setup>
import { computed, ref, onMounted } from "vue";
import { withBase } from "vitepress";
import { useBookLocale } from "../locale";
const { isEnglish, book, localLink } = useBookLocale();
const last = ref(null);
const copy = computed(() => isEnglish.value ? {
  subtitle: "From model capabilities to reliable Agent systems",
  description: "An open-source guide to taking agents from prototypes to production. Read the white paper, look up an engineering problem, or test a fix in your browser.",
  start: "Start reading", contents: "Browse the contents", problems: "Engineering Problem Library", labs: "Online Engineering Labs", games: "Games (Chinese)",
  map: "Project map", architecture: "Project architecture", outcome: "Solve real engineering problems", feedback: "Field feedback and new cases",
  available: "Available", new: "Newly launched", shortNew: "New", planned: "Planned", chinese: "Chinese",
  learning: "Systematic Learning", learningDetail: "Follow the white paper from architecture and building to runtime, governance, optimization, and enterprise practice.", learningLink: "Explore the white paper",
  problemsDetail: "Search by symptom and find triage steps, full answers where available, and links to the relevant chapters.", problemsLink: "Find an engineering problem",
  labsDetail: "Edit agent logic in your browser. Run tests on refund timeouts, checkpoint recovery, memory scope, and call costs.", labsLink: "Explore the labs",
  failures: "Failure Case Library", failuresDetail: "Sanitized incident write-ups: what failed, how teams contained the impact, and how they verified their fixes.",
  tools: "Engineering Tools & Skills", toolsDetail: "Reusable tools, templates, and agent skills for applying engineering methods in your own projects.",
  resume: "Continue reading: ", github: "Contribute on GitHub",
  overview: "Book overview", chapters: "chapters across the Agent lifecycle", parts: "parts to build understanding step by step", cases: "cases from first-hand practice", update: "New practices added every week",
  directory: "White paper contents", fromDevelopers: "Start with developers' real challenges", survey: "Explore the November 2026 Agent developer survey and the shared challenges of production adoption.", surveyLink: "Read the survey report →",
  invitation: "Let practice shape the next page.", invitationText: "Maintained by Alibaba Cloud and the community. Share corrections, suggestions and your first-hand engineering experience.", contribute: "Contribute ↗",
} : {
  subtitle: "从模型能力，到可靠的 Agent 系统",
  description: "面向开发者的开源工程指南，关注 Agent 如何从原型走向生产。读白皮书建立体系，带着症状去问题库排查，或在浏览器里动手验证一个处理策略。",
  start: "开始阅读白皮书", contents: "浏览全书目录", problems: "工程问题库", labs: "在线工程实验", games: "游戏闯关",
  map: "项目地图", architecture: "项目架构", outcome: "解决实际工程问题", feedback: "实践反馈与新案例",
  available: "已上线", new: "新上线", shortNew: "新上线", planned: "待上线", chinese: "",
  learning: "系统学习", learningDetail: "阅读白皮书，沿架构、构建、运行、治理、调优到企业实践，理解怎样构建可靠的 Agent 系统。", learningLink: "进入白皮书目录",
  problemsDetail: "从症状出发查找高频工程问题，查看快速排查建议、已发布的完整解答和相关章节。", problemsLink: "查找工程问题",
  labsDetail: "在浏览器里修改 Agent 逻辑并运行测试。现有退款超时、断点恢复、记忆边界和调用成本四个实验。", labsLink: "进入实验目录",
  failures: "失败案例库", failuresDetail: "计划收录脱敏复盘，说明失败如何发生、如何止损，以及怎样验证改动有效。",
  tools: "工程工具与技能", toolsDetail: "计划整理可复用的工具、模板和 Agent 技能，帮助开发者把工程方法用在自己的项目里。",
  resume: "继续上次阅读：", github: "在 GitHub 上参与共建",
  overview: "全书概览", chapters: "个章节，涵盖 Agent 全生命周期", parts: "个篇章，循序建立认知", cases: "个案例，来自一线实践", update: "每周新增最新实践",
  directory: "白皮书篇章", fromDevelopers: "从开发者的现实出发", survey: "阅读 2026 年 11 月 Agent 开发者调研，了解工程落地的共同挑战。", surveyLink: "阅读调研报告 →",
  invitation: "让实践成为下一页的答案。", invitationText: "开源项目由阿里云与社区共同维护，欢迎反馈修改建议和您的一线实践。", contribute: "参与共建 ↗",
});
const areas = computed(() => {
  const c = copy.value;
  return [
    { id: "learning", title: c.learning, detail: c.learningDetail, status: c.available, href: localLink("/contents.html"), label: c.learningLink },
    { id: "problems", title: c.problems, detail: c.problemsDetail, status: c.new, href: withBase("/problems/"), label: c.problemsLink, language: c.chinese },
    { id: "labs", title: c.labs, detail: c.labsDetail, status: c.available, href: withBase("/challenges/"), label: c.labsLink, language: c.chinese, target: "_self" },
    { id: "failures", title: c.failures, detail: c.failuresDetail, status: c.planned },
    { id: "tools", title: c.tools, detail: c.toolsDetail, status: c.planned },
  ];
});
const architectureIcons = {
  learning: "M8 4v10m0-9C6 3.5 4 3.5 2 4v9c2-.5 4-.5 6 1 2-1.5 4-1.5 6-1V4c-2-.5-4-.5-6 1Z",
  problems: "M13.5 11V3H2.5v8h3v3l4-3h4ZM6.5 6a1.5 1.5 0 1 1 2.4 1.2c-.6.4-.9.6-.9 1.1M8 10h.01",
  labs: "M6 2h4M7 2v5l-4 5.5A1 1 0 0 0 4 14h8a1 1 0 0 0 1-1.5L9 7V2M5 10h6",
  failures: "M8 2.8 14 13H2L8 2.8ZM8 6.5v3m0 1.5h.01",
  tools: "M2 7h12v6H2zM2 7V5h12v2M6 5V3h4v2M6.5 9h3",
};
onMounted(() => {
  try {
    const key = isEnglish.value ? "handbook:last:en" : "handbook:last";
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved?.href?.startsWith(localLink("/")) && !saved.href.startsWith("//")) last.value = saved;
  } catch { /* Reading works when storage is unavailable. */ }
});
</script>

<template>
  <main class="book-home vp-raw" :class="{ 'english-home': isEnglish }">
    <section class="book-hero" aria-labelledby="book-title">
      <div class="hero-copy">
        <h1 id="book-title">AI Agent<br /><em>Handbook</em></h1>
        <p class="hero-subtitle">{{ copy.subtitle }}</p>
        <p class="hero-description">{{ copy.description }}</p>
        <div class="hero-actions">
          <a class="book-button primary" :href="localLink('/preface.html')">{{ copy.start }} <span aria-hidden="true">→</span></a>
          <a v-for="area in areas.slice(1, 3)" :key="area.id" class="book-button secondary" :href="area.href" :target="area.target">{{ area.title }}{{ area.language ? ` (${area.language})` : '' }}</a>
          <div class="practice-actions">
            <a :href="localLink('/contents.html')">{{ copy.contents }}</a>
            <a :href="localLink('/games/')" target="_self">{{ copy.games }}</a>
          </div>
        </div>
        <a v-if="last" class="continue-reading" :href="last.href">{{ copy.resume }}{{ last.title }} <span>→</span></a>
        <a class="hero-github" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" /></svg>
          <span>{{ copy.github }}</span><span class="hero-github-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
      <figure class="hero-architecture" aria-labelledby="hero-architecture-caption">
        <figcaption id="hero-architecture-caption" class="architecture-caption">{{ copy.architecture }}</figcaption>
        <p class="architecture-root">AI Agent <em>Handbook</em></p>
        <ul class="architecture-branches">
          <li v-for="area in areas" :key="area.id" class="architecture-branch" :class="{ 'is-planned': !area.href }">
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path :d="architectureIcons[area.id]" /></svg>
            <span class="architecture-area">{{ area.title }}</span>
            <span class="architecture-status" :class="{ 'is-new': area.id === 'problems' }">{{ area.id === 'problems' ? copy.shortNew : area.status }}</span>
          </li>
        </ul>
        <div class="architecture-outcome">
          <p><span aria-hidden="true">↓</span>{{ copy.outcome }}</p>
          <p><span aria-hidden="true">↺</span>{{ copy.feedback }}</p>
        </div>
      </figure>
    </section>
    <section class="project-map" aria-labelledby="project-map-title">
      <div class="section-heading"><h2 id="project-map-title">{{ copy.map }}</h2></div>
      <div class="project-grid">
        <article v-for="area in areas" :key="area.id" class="project-area" :class="{ planned: !area.href }">
          <div class="project-status" :class="{ 'new-area': area.id === 'problems' }">{{ area.status }}<span v-if="area.language"> · {{ area.language }}</span></div>
          <h3>{{ area.title }}</h3>
          <p>{{ area.detail }}</p>
          <a v-if="area.href" :href="area.href" :target="area.target">{{ area.label }} <span aria-hidden="true">→</span></a>
        </article>
      </div>
    </section>
    <div class="book-facts" :aria-label="copy.overview">
      <div><strong>{{ book.chapterCount }}</strong><span>{{ copy.chapters }}</span></div>
      <div><strong>{{ book.parts.length }}</strong><span>{{ copy.parts }}</span></div>
      <div><strong>{{ book.caseCount }}</strong><span>{{ copy.cases }}</span><em class="facts-update">{{ copy.update }}</em></div>
    </div>
    <section class="book-parts" aria-labelledby="parts-title">
      <div class="section-heading"><h2 id="parts-title">{{ copy.directory }}</h2></div>
      <div class="parts-grid">
        <a v-for="(part, i) in book.parts" :key="part.id" class="part-card" :href="localLink(part.href)">
          <div class="part-topline"><span>PART {{ String(i + 1).padStart(2, '0') }}</span><span>↗</span></div>
          <h3>{{ part.title }} <small v-if="!isEnglish">{{ part.english }}</small></h3>
          <p>{{ part.description }}</p>
          <span class="part-range">{{ isEnglish ? `Chapters ${part.range}` : `第 ${part.range} 章` }}</span>
        </a>
        <a class="part-card survey-card" :href="localLink('/survey.html')">
          <div class="part-topline"><span>COMMUNITY INSIGHTS</span><span>↗</span></div>
          <h3>{{ copy.fromDevelopers }}</h3><p>{{ copy.survey }}</p><span class="part-range">{{ copy.surveyLink }}</span>
        </a>
      </div>
    </section>
    <section class="book-invitation">
      <div><p class="book-eyebrow">BUILT IN THE OPEN</p><h2>{{ copy.invitation }}</h2><p>{{ copy.invitationText }}</p></div>
      <a class="book-button secondary" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener noreferrer">{{ copy.contribute }}</a>
    </section>
  </main>
</template>
