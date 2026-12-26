<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
import { useBookLocale } from '../locale'
import { data } from './home.data.mjs'
import { createLanding } from './landing.mjs'
import './landing.css'

const { isEnglish, book, localLink } = useBookLocale()
const t = (zh,en) => isEnglish.value ? en : zh
const base = withBase('/')
const landing = createLanding(data,book.value,base,Number(isEnglish.value))
const initial = landing.html()
const host = ref(null)
const last = ref(null)
let dispose
onMounted(()=>{
  dispose=landing.mount(host.value)
  try {
    const record=JSON.parse(localStorage.getItem(isEnglish.value ? 'handbook:last:en' : 'handbook:last') || 'null')
    if(typeof record?.href !== 'string' || typeof record.title !== 'string') return
    const u=new URL(record.href,location.origin)
    if(u.origin!==location.origin || !u.pathname.startsWith(localLink('/')) || !u.pathname.endsWith('.html')) return
    if(!isEnglish.value && u.pathname.startsWith(withBase('/en/'))) return
    last.value={ href:u.pathname+u.hash, title:record.title }
  } catch { /* Reading progress is optional. */ }
})
onBeforeUnmount(()=>dispose?.())
</script>

<template>
  <main class="hb-landing vp-raw">
    <div ref="host" class="hb-host" v-html="initial"></div>
    <section class="wrap hb-reading" aria-labelledby="parts-title">
      <div class="sectionhead">
        <h2 id="parts-title">{{ t('白皮书篇章','White paper') }}</h2>
        <div class="map-actions">
          <a :href="localLink('/preface.html')">{{ t('开始阅读白皮书','Start reading') }}</a>
          <a :href="localLink('/contents.html')">{{ t('浏览全书目录','Table of contents') }}</a>
        </div>
      </div>
      <a v-if="last" class="continue-reading" :href="last.href">{{ t('继续上次阅读','Continue reading') }} · {{ last.title }}</a>
      <div class="hb-parts">
        <a v-for="part in book.parts" :key="part.id" class="hb-part" :href="localLink(part.href)">
          <small>{{ t('第 '+part.range+' 章','Chapters '+part.range) }}</small>
          <b>{{ part.title }}</b>
          <p>{{ part.description }}</p>
        </a>
        <a class="hb-part hb-survey" :href="localLink('/survey.html')">
          <small>{{ t('2026 年 11 月','November 2026') }}</small>
          <b>{{ t('Agent 开发者调研','Agent developer survey') }}</b>
          <p>{{ t('了解开发者在生产实践中遇到的挑战。','See which production challenges developers face.') }}</p>
        </a>
      </div>
      <div class="hb-end">
        <a :href="localLink('/about.html')">{{ t('关于本书','About') }}</a>
        <a :href="withBase('/games/')" target="_self">{{ t('游戏闯关','Games (Chinese)') }}</a>
        <a :href="withBase('/challenges/')" target="_self">{{ t('在线实验','Labs (Chinese)') }}</a>
        <a href="https://github.com/aliyun/ai-agent-handbook/issues" target="_blank" rel="noopener noreferrer">{{ t('反馈难题','Report a problem') }}</a>
        <a class="hero-github" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener noreferrer">{{ t('在 GitHub 上参与共建','Contribute on GitHub') }}</a>
      </div>
    </section>
  </main>
</template>
