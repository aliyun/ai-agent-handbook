<script setup>
import DefaultTheme from "vitepress/theme";
import { useData } from "vitepress";
import ReaderTools from "./components/ReaderTools.vue";
import { useBookLocale } from "./locale";
const { isEnglish, localLink } = useBookLocale();
const { frontmatter } = useData();
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-after>
      <span v-if="frontmatter.pageClass === 'problem-field-guide'" class="field-guide-wordmark">AI Agent Handbook</span>
    </template>
    <template #nav-bar-content-before>
      <a v-if="frontmatter.pageClass === 'problem-field-guide'" class="field-guide-handbook-link" :href="localLink('/contents.html')">{{ isEnglish ? 'Handbook' : '工程手册' }}</a>
    </template>
    <template #nav-screen-content-before>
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
@media (min-width: 371px) and (max-width: 767px) {
  .problem-field-guide .VPNavBarSocialLinks { display: flex; align-items: center; margin-right: 0; }
  .problem-field-guide .VPNavBarAppearance + .VPNavBarSocialLinks::before { display: none; }
  .problem-field-guide .VPNavScreenSocialLinks { display: none; }
}
</style>
