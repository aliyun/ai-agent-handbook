<script setup>
import { useBookLocale } from "../locale";
const { isEnglish, book, localLink } = useBookLocale();
</script>
<template>
  <div class="book-contents">
    <div class="contents-intro">
      <a :href="localLink('/preface.html')">{{ isEnglish ? 'Preface' : '序言' }} →</a>
      <a :href="localLink('/preface/putting-intelligence-to-work.html')">{{ isEnglish ? 'Putting Intelligence to Work: From Creating Intelligence to Using It Well' : '智以致用：从造出智能，到用好智能' }} →</a>
      <a :href="localLink('/survey.html')">{{ isEnglish ? 'Agent Developer Survey (November 2026)' : '2026 年 11 月 Agent 开发者调研' }} →</a>
      <a :href="localLink('/survey/archive/2026-original.html')">{{ isEnglish ? 'Agent Developer Survey (January–July 2026)' : '2026 Agent 开发者调研（1月-7月）' }} →</a>
    </div>
    <section
      v-for="(part, index) in book.parts"
      :key="part.id"
      class="contents-part"
    >
      <header>
        <span class="book-eyebrow"
          >PART {{ String(index + 1).padStart(2, "0") }}</span
        >
        <h2 :id="part.id">
          <a :href="localLink(part.href)"
            >{{ part.title }} <small>{{ isEnglish ? 'Part overview' : '本篇导读' }} →</small></a
          >
        </h2>
        <p>{{ part.description }}</p>
      </header>
      <ol>
        <li v-for="page in part.pages" :key="page.href">
          <a :href="localLink(page.href)">{{ page.title }}</a>
          <ul v-if="page.children">
            <li v-for="child in page.children" :key="child.href">
              <a :href="localLink(child.href)">{{ child.title }}</a>
            </li>
          </ul>
        </li>
      </ol>
    </section>
  </div>
</template>
