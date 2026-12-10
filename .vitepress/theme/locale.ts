import { computed } from "vue";
import { useData, withBase } from "vitepress";
import { data as data } from "../book.data";

export function useBookLocale() {
  const { lang } = useData();
  const isEnglish = computed(() => lang.value === "en");
  const book = computed(() => isEnglish.value ? data.english : data);
  const localLink = (href: string) => withBase(
    isEnglish.value && !href.startsWith("/en/") && !/^\/(challenges|games)\//.test(href)
      ? "/en" + href : href,
  );
  return { isEnglish, book, localLink };
}
