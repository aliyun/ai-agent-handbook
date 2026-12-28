import { withBase } from "vitepress";
import DefaultTheme from "vitepress/theme";
import Layout from "./Layout.vue";
import BookHome from "./components/BookHome.vue";
import BookContents from "./components/BookContents.vue";
import ChapterIndex from "./components/ChapterIndex.vue";
import MermaidDiagram from "./components/MermaidDiagram.vue";
import "./style.css";

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router }) {
    // Both homepages and the Chinese catalog are standalone in the Pages artifact.
    // Use the assembled document rather than the fallback Vue route from reader pages.
    if (import.meta.env.PROD && typeof window !== "undefined") {
      const previous = router.onBeforeRouteChange;
      const entries = new Set([withBase("/"), withBase("/en/"), withBase("/problems/")]);
      const canonical = (path: string) => path.replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/?$/, "/");
      router.onBeforeRouteChange = async (to: string) => {
        if (previous && (await previous(to)) === false) return false;
        const url = new URL(to, window.location.href);
        const entry = canonical(url.pathname);
        if (url.origin === window.location.origin && entries.has(entry) && canonical(window.location.pathname) !== entry) {
          url.pathname = entry;
          window.location.assign(url.href);
          return false;
        }
      };
    }
    app.component("BookHome", BookHome);
    app.component("BookContents", BookContents);
    app.component("ChapterIndex", ChapterIndex);
    app.component("MermaidDiagram", MermaidDiagram);
  },
};
