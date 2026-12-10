<script setup>
import DefaultTheme from "vitepress/theme";
import ReaderTools from "./components/ReaderTools.vue";
import { useBookLocale } from "./locale";
const { isEnglish } = useBookLocale();
</script>

<template>
  <DefaultTheme.Layout>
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
