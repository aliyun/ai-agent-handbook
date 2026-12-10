<script setup>
import { computed } from "vue";
import { useBookLocale } from "../locale";
const { book, localLink } = useBookLocale();
const props = defineProps({ chapter: [Number, String] });
const chapter = computed(() =>
  book.value.parts.flatMap((p) => p.pages).find((p) => p.chapter === props.chapter),
);
</script>
<template>
  <ol class="case-index">
    <li v-for="(page, i) in chapter?.children" :key="page.href">
      <a :href="localLink(page.href)"
        ><span>{{ String(i + 1).padStart(2, "0") }}</span
        >{{ page.title }} <b>→</b></a
      >
    </li>
  </ol>
</template>
