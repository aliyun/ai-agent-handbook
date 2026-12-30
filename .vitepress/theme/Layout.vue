<script setup>
import DefaultTheme from "vitepress/theme";
import { useData } from "vitepress";
import RepositoryStars from "./components/RepositoryStars.vue";
import ReaderTools from "./components/ReaderTools.vue";
import { useBookLocale } from "./locale";
const { isEnglish, localLink } = useBookLocale();
const { frontmatter, page } = useData();
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-after>
      <span v-if="frontmatter.pageClass === 'handbook-landing'" class="hb-brand">AI Agent Handbook</span>
      <span v-if="frontmatter.pageClass === 'problem-field-guide'" class="field-guide-wordmark">AI Agent Handbook</span>
    </template>
    <template #nav-bar-content-before>
      <nav v-if="frontmatter.pageClass === 'handbook-landing'" class="hb-nav" :aria-label="isEnglish ? 'Handbook' : '手册导航'">
        <a :href="localLink('/')" aria-current="page">{{ isEnglish ? 'Home' : '首页' }}</a>
        <a :href="localLink('/problems/')" :aria-label="isEnglish ? 'Problems' : '工程问题库'">{{ isEnglish ? 'Problems' : '难题库' }}</a>
        <a :href="localLink('/contents.html')">{{ isEnglish ? 'White paper' : '白皮书' }}</a>
        <a :href="localLink('/challenges/')" target="_self" :aria-label="isEnglish ? 'Online labs (Chinese)' : '在线工程实验'">{{ isEnglish ? 'Labs' : '在线实验' }}</a>
        <a :href="localLink('/games/')" target="_self" :aria-label="isEnglish ? 'Games (Chinese)' : '游戏闯关'">{{ isEnglish ? 'Games' : '游戏闯关' }}</a>
        <a :href="isEnglish ? 'https://github.com/aliyun/ai-agent-handbook/blob/main/README_EN.md' : 'https://github.com/aliyun/ai-agent-handbook#readme'" target="_blank" rel="noopener noreferrer">GitHub README</a>
      </nav>
      <a v-if="frontmatter.pageClass === 'problem-field-guide'" class="field-guide-handbook-link" :href="localLink('/contents.html')">{{ isEnglish ? 'Handbook' : '工程手册' }}</a>
    </template>
    <template #nav-bar-content-after><RepositoryStars v-if="!page.isNotFound" /></template>
    <template #nav-screen-content-before>
      <a v-if="frontmatter.pageClass === 'handbook-landing'" class="field-guide-handbook-link-mobile" :href="isEnglish ? 'https://github.com/aliyun/ai-agent-handbook/blob/main/README_EN.md' : 'https://github.com/aliyun/ai-agent-handbook#readme'" target="_blank" rel="noopener noreferrer">GitHub README</a>
      <a v-if="frontmatter.pageClass === 'problem-field-guide'" class="field-guide-handbook-link-mobile" :href="localLink('/contents.html')">{{ isEnglish ? 'Handbook' : '工程手册' }}</a>
    </template>
    <template #doc-before><ReaderTools /></template>
    <template #doc-after>
      <p class="book-feedback">
        {{ isEnglish ? 'Found an issue or have an engineering practice to share?' : '发现问题或有实践经验想分享？' }}
        <a
          href="https://github.com/aliyun/ai-agent-handbook/issues"
          target="_blank"
          rel="noopener noreferrer"
          >{{ isEnglish ? 'Join the discussion' : '参与本书讨论' }} ↗</a
        >
      </p>
    </template>
  </DefaultTheme.Layout>
</template>

<style>
/* Keep VitePress's original navigation on the not-found page. */
.Layout:has(.VPNavBar .hb-stars) :is(.VPNavBarSocialLinks, .VPNavScreenSocialLinks) { display: none; }
.hb-brand{font:bold 20px Georgia,'Times New Roman',serif;letter-spacing:-.65px;white-space:nowrap;margin-left:6px}
.hb-nav{display:none}
@media(min-width:1100px){
  .handbook-landing .VPNavBarMenu{display:none!important}
  .handbook-landing .hb-nav{display:flex;align-items:center;gap:clamp(16px,1.85vw,36px);margin:0 18px 0 clamp(16px,2vw,32px);white-space:nowrap;font-size:14px;font-weight:550;pointer-events:auto}
  .hb-nav a{height:var(--vp-nav-height);display:flex;align-items:center}
  .hb-nav a[aria-current],.hb-nav a:hover{color:var(--vp-c-brand-1);box-shadow:inset 0 -2px var(--vp-c-brand-1)}
}
@media(min-width:768px) and (max-width:1099px){.hb-brand{display:none}}
@media(max-width:500px){.hb-brand{font-size:16px}}
@media(max-width:355px){.hb-brand{font-size:14px}}

.problem-field-guide {
  --field-guide-line: #dedfda;
  --vp-c-divider: var(--field-guide-line);
  --vp-c-gutter: var(--field-guide-line);
  --vp-nav-height: 68px;
}
.dark .problem-field-guide { --field-guide-line: #39443e; }
.problem-field-guide .VPNavBarSearch { display: none; }
.problem-field-guide .VPNavBar .container { max-width: 1460px; }
.problem-field-guide .VPNavBarTitle .title { font: 23px Georgia, 'Times New Roman', serif; letter-spacing: -.55px; }
.problem-field-guide .VPNavBarTitle .logo { height: 30px; margin-right: 12px; }
.problem-field-guide .VPNavBarMenuLink.active { font-weight: 600; }
.problem-field-guide .VPNavBarMenuLink.active span { box-shadow: inset 0 -2px var(--vp-c-brand-1); }
.problem-field-guide .field-guide-handbook-link { display: none; pointer-events: auto; }
.problem-field-guide .field-guide-handbook-link-mobile { display: block; border-bottom: 1px solid var(--field-guide-line); padding: 12px 0; font-size: 14px; font-weight: 500; }
.problem-field-guide .field-guide-handbook-link:hover, .problem-field-guide .field-guide-handbook-link-mobile:hover { color: var(--vp-c-brand-1); }
@media (min-width: 768px) {
  .problem-field-guide .field-guide-handbook-link { display: flex; align-items: center; align-self: stretch; padding: 0 12px; font-size: 14px; font-weight: 500; }
}
@media (max-width: 959px) {
  .problem-field-guide .VPNav { position: sticky; }
}
@media (max-width: 800px) {
  .problem-field-guide { --vp-nav-height: 60px; }
  .problem-field-guide .VPNavBarTitle .title { font-size: 19px; }
  .problem-field-guide .VPNavBarTitle .logo { height: 26px; margin-right: 8px; }
}
@media (max-width: 767px) {
  .problem-field-guide .VPNavBar .wrapper { padding: 0 12px 0 16px; }
  .problem-field-guide .VPNavBarAppearance { display: flex; align-items: center; }
  .problem-field-guide .VPNavBar .VPNavBarAppearance::before { display: none; }
  .problem-field-guide .VPNavScreenAppearance { display: none; }
}
</style>
