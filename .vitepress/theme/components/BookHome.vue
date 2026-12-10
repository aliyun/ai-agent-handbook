<script setup>
import { computed, ref, onMounted } from "vue";
import { useBookLocale } from "../locale";
const { isEnglish, book, localLink } = useBookLocale();
const last = ref(null);
const copy = computed(() => isEnglish.value ? {
  subtitle: "From model capabilities to reliable Agent systems",
  description: "A field guide to enterprise Agent engineering. Follow the full lifecycle—architecture, building, runtime, governance and optimization—to understand how Agents move from prototypes into production.",
  start: "Start reading", contents: "Browse the contents", code: "Code challenges (Chinese)", games: "Games (Chinese)",
  resume: "Continue reading: ", github: "Contribute on GitHub", cover1: "Agent Engineering", cover2: "Handbook", coverBottom: "From architecture to practice",
  overview: "Book overview", chapters: "chapters across the Agent lifecycle", parts: "parts to build understanding step by step", cases: "cases from first-hand practice", update: "New practices added every week",
  directory: "Contents", fromDevelopers: "Start with developers' real challenges", survey: "Explore the November 2026 Agent developer survey and the shared challenges of production adoption.", surveyLink: "Read the survey report →",
  invitation: "Let practice shape the next page.", invitationText: "Maintained by Alibaba Cloud and the community. Share corrections, suggestions and your first-hand engineering experience.", contribute: "Contribute ↗",
} : {
  subtitle: "从模型能力，到可靠的 Agent 系统",
  description: "一本面向企业级智能体的工程实践指南。沿着架构、构建、运行、治理与调优的完整生命周期，理解 Agent 如何从原型走向生产。",
  start: "开始阅读", contents: "浏览全书目录", code: "代码实战", games: "游戏闯关",
  resume: "继续上次阅读：", github: "在 GitHub 上参与共建", cover1: "智能体工程", cover2: "白皮书", coverBottom: "从架构到实践",
  overview: "全书概览", chapters: "个章节，涵盖 Agent 全生命周期", parts: "个篇章，循序建立认知", cases: "个案例，来自一线实践", update: "每周新增最新实践",
  directory: "目录", fromDevelopers: "从开发者的现实出发", survey: "阅读 2026 年 11 月 Agent 开发者调研，了解工程落地的共同挑战。", surveyLink: "阅读调研报告 →",
  invitation: "让实践成为下一页的答案。", invitationText: "开源项目由阿里云与社区共同维护，欢迎反馈修改建议和您的一线实践。", contribute: "参与共建 ↗",
});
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
          <a class="book-button primary" :href="localLink('/preface.html')">{{ copy.start }} <span>→</span></a>
          <a class="book-button secondary" :href="localLink('/contents.html')">{{ copy.contents }}</a>
          <div class="practice-actions">
            <a class="book-button secondary challenge-entry" :href="localLink('/challenges/')" target="_self">{{ copy.code }} <span aria-hidden="true">→</span></a>
            <a class="book-button secondary challenge-entry" :href="localLink('/games/')" target="_self">{{ copy.games }} <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <a v-if="last" class="continue-reading" :href="last.href">{{ copy.resume }}{{ last.title }} <span>→</span></a>
        <a class="hero-github" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" /></svg>
          <span>{{ copy.github }}</span><span class="hero-github-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
      <div class="book-cover" aria-hidden="true">
        <div class="cover-title">{{ copy.cover1 }}<br />{{ copy.cover2 }}</div>
        <div class="cover-orbit"><div class="orbit one" /><div class="orbit two" /><div class="orbit three" /></div>
        <div class="cover-bottom">{{ copy.coverBottom }}<br /><span>A FIELD GUIDE TO AGENT ENGINEERING</span></div>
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
