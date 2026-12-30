import { defineConfig } from "vitepress";
import mathjax from "handbook-mathjax";
import MarkdownIt from "markdown-it";
import {
  readingOrder,
  problemReadingOrder,
  englishProblemReadingOrder,
  englishReadingOrder,
  getPage,
  pages,
  sidebar,
  problemSidebar,
  englishProblemSidebar,
  englishSidebar,
  readSource,
  repository,
} from "./book.mjs";
import { bookMarkdown } from "./markdown.mjs";
import { splitEnglishArticle } from "./search.mjs";

const base = process.env.SITE_BASE || "/ai-agent-handbook/";
if (!base.startsWith("/") || !base.endsWith("/"))
  throw new Error("SITE_BASE must start and end with /");

// The v5 Markdown plugin emits identical CSS per formula under a generated wrapper ID.
// Keep the stylesheet once per page (including on client-side navigation) and
// render the formula itself as static markup rather than as Vue components.
const mathOutput = /^\s*<span id="(mjx-[\da-f]+)">\s*<style>([\s\S]*?)<\/style>\s*([\s\S]*?)\s*<\/span>\s*$/;
function unpackMath(html: string) {
  const match = mathOutput.exec(html);
  if (!match) throw new Error("Unexpected MathJax renderer output");
  return { css: match[2].replaceAll(`#${match[1]}`, ".book-math"), formula: match[3] };
}
const { css: mathStyles } = unpackMath(new MarkdownIt().use(mathjax).renderInline("$x$"));

// Keep language-switch landings available without advertising them as translations.
const pendingUrls = new Set(pages.filter(page => page.translationPending).map(page => page.href.slice(1)));

export default defineConfig({
  title: "AI Agent Handbook",
  titleTemplate: ":title · AI Agent Handbook",
  description:
    "面向开发者的开源 Agent 工程指南：系统阅读白皮书、按症状查工程问题、在浏览器里动手做实验。",
  lang: "zh-CN",
  locales: {
    root: { label: "简体中文", lang: "zh-CN" },
    en: {
      label: "English",
      lang: "en",
      description: "An open-source field guide to enterprise Agent engineering, from architecture and building to runtime, governance and optimization.",
      themeConfig: {
        logo: { src: "/favicon.svg", alt: "Home" },
        langMenuLabel: "Change language",
        nav: [
          { text: "Download PDF", link: "https://github.com/aliyun/ai-agent-handbook/releases/tag/V1.0.0" },
          {
            text: "Practice",
            activeMatch: "^/en/problems/",
            items: [
              { text: "Engineering Problem Library", link: "/en/problems/" },
              { text: "Online Engineering Labs (Chinese)", link: "/challenges/", target: "_self" },
              { text: "Games (Chinese)", link: "/games/", target: "_self" },
            ],
          },
        ],
        sidebar: { "/en/problems/": englishProblemSidebar, "/": englishSidebar },
        outline: { level: [2, 3], label: "On this page" },
        docFooter: { prev: "Previous", next: "Next" },
        editLink: { text: "Edit this page on GitHub" },
        lastUpdated: { text: "Last updated", formatOptions: { dateStyle: "medium" } },
        socialLinks: [{ icon: "github", link: repository, ariaLabel: "GitHub repository" }],
        darkModeSwitchLabel: "Appearance",
        lightModeSwitchTitle: "Switch to light theme",
        darkModeSwitchTitle: "Switch to dark theme",
        sidebarMenuLabel: "Contents",
        returnToTopLabel: "Return to top",
        skipToContentLabel: "Skip to content",
        notFound: { title: "Page not found", quote: "Explore the contents or search for a topic.", linkLabel: "Go home", linkText: "Go home" },
        footer: { message: "An open-source field guide to enterprise Agent engineering", copyright: "Apache-2.0 · Alibaba Cloud and community contributors" },
      },
    },
  },
  base,
  cleanUrls: false,
  // A book's sidebar contains many long chapters; fetch each when opened.
  router: { prefetchLinks: false },
  lastUpdated: true,
  srcExclude: [
    "node_modules/**",
    "scripts/**",
    "tests/**",
    "WEBSITE.md",
    "README_EN.md",
    "共读微信群.md",
  ],
  // Match literal source paths; titles may contain route-pattern characters like +.
  rewrites: (source) => {
    const page = getPage(source);
    return page ? page.route + ".md" : source;
  },
  head: [
    ["link", { rel: "stylesheet", href: `${base}handbook-stars.css` }],
    [
      "link",
      { rel: "icon", type: "image/svg+xml", href: `${base}favicon.svg` },
    ],
    ["meta", { name: "theme-color", content: "#f8f7f3" }],
    ["meta", { property: "og:type", content: "book" }],
    ["meta", { property: "og:site_name", content: "AI Agent Handbook" }],
    ["style", { id: "book-math-styles" }, mathStyles],
  ],
  sitemap: {
    hostname:
      process.env.SITE_URL || "https://aliyun.github.io/ai-agent-handbook/",
    transformItems(items) {
      return items.filter(({ url }) => !pendingUrls.has(url)).map(item => {
        if (!item.links?.some(({ url }) => pendingUrls.has(url))) return item;
        const links = item.links.filter(({ url }) => !pendingUrls.has(url));
        return { ...item, links: links.length > 1 ? links : undefined };
      });
    },
  },
  transformHead({ pageData }) {
    if (getPage(pageData.relativePath)?.translationPending)
      return [["meta", { name: "robots", content: "noindex" }]];
  },
  markdown: {
    lineNumbers: false,
    languageAlias: { mysql: "sql" },
    image: { lazyLoading: true },
    config(md) {
      // VitePress 1.6's built-in integration requires the v4 peer and its old parser tree.
      md.use(mathjax);
      for (const rule of ["math_inline", "math_block"]) {
        const render = md.renderer.rules[rule]!;
        md.renderer.rules[rule] = (...args) => {
          const { formula } = unpackMath(render(...args));
          const html = rule === "math_block"
            ? formula.replace(/^<mjx-container /, '<mjx-container tabindex="0" ')
            : formula;
          return `<span class="book-math" v-pre>${html}</span>`;
        };
      }
      bookMarkdown(md);
    },
  },
  transformPageData(pageData) {
    const page = getPage(pageData.relativePath);
    if (!page) return;
    const order = page.problemId
      ? (page.locale === "en" ? englishProblemReadingOrder : problemReadingOrder)
      : (page.locale === "en" ? englishReadingOrder : readingOrder);
    const index = order.findIndex((p) => p.source === page.source);
    if (page.headers) {
      const headers = [], stack = [];
      for (const heading of page.headers) {
        const entry = { ...heading, children: [] };
        while (stack.length && stack.at(-1).level >= entry.level) stack.pop();
        (stack.length ? stack.at(-1).children : headers).push(entry);
        stack.push(entry);
      }
      pageData.headers = headers;
    }
    const link = (p) => p
      ? { text: p.problemId ? `${p.problemId} · ${p.title}` : p.title, link: p.href }
      : false;
    const source = readSource(page.source);
    const prose = source
      .replace(/```[\s\S]*?```/g, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    const cjk = (prose.match(/[\u3400-\u9fff]/g) || []).length;
    const words = (prose.match(/[a-zA-Z]+/g) || []).length;
    pageData.title = page.title;
    Object.assign(pageData.frontmatter, {
      title: page.title,
      bookSource: page.problemId && page.locale === "en" ? page.source
        : (page.originalHref && readingOrder.find(original => original.href === page.originalHref)?.source) || page.originalSource || page.source,
      bookPart: page.part,
      bookChapter: page.chapter,
      readingMinutes: Math.max(1, Math.ceil(cjk / 450 + words / 220)),
      prev: index > 0 ? link(order[index - 1]) : false,
      next: index >= 0 ? link(order[index + 1]) : false,
      editLink: !!page.originalSource || !page.source.startsWith("website/"),
    });
  },
  themeConfig: {
    logo: { src: "/favicon.svg", alt: "返回首页" },
    siteTitle: false,
    langMenuLabel: "切换语言",
    nav: [
      {
        text: "工程问题库",
        link: "/problems/",
        activeMatch: "^/problems/",
      },
      {
        text: "在线工程实验",
        link: "/challenges/",
        target: "_self",
      },
      {
        text: "游戏闯关",
        link: "/games/",
        target: "_self",
      },
    ],
    sidebar: { "/problems/": problemSidebar, "/": sidebar },
    outline: { level: [2, 3], label: "本章内容" },
    docFooter: { prev: "上一篇", next: "下一篇" },
    editLink: {
      pattern: ({ frontmatter, filePath }) =>
        `https://github.com/aliyun/ai-agent-handbook/edit/main/${(frontmatter.bookSource || filePath).split("/").map(encodeURIComponent).join("/")}`,
      text: "在 GitHub 上完善本页",
    },
    lastUpdated: { text: "最后更新", formatOptions: { dateStyle: "medium" } },
    socialLinks: [
      { icon: "github", link: repository, ariaLabel: "GitHub 仓库" },
    ],
    darkModeSwitchLabel: "阅读主题",
    lightModeSwitchTitle: "切换浅色主题",
    darkModeSwitchTitle: "切换深色主题",
    sidebarMenuLabel: "全书目录",
    returnToTopLabel: "回到顶部",
    skipToContentLabel: "跳转到正文",
    notFound: {
      title: "没有找到这一页",
      quote: "可以从全书目录继续阅读，或使用搜索寻找相关主题。",
      linkLabel: "返回首页",
      linkText: "返回首页",
    },
    search: {
      provider: "local",
      options: {
        locales: {
          en: { translations: {
            button: { buttonText: "Search the book", buttonAriaLabel: "Search the book" },
            modal: { displayDetails: "Show details", resetButtonTitle: "Reset search", backButtonTitle: "Back", noResultsText: "No results found", footer: { selectText: "Select", navigateText: "Navigate", closeText: "Close" } },
          } },
        },
        miniSearch: {
          _splitIntoSections: splitEnglishArticle,
          options: {
            // Shared by the build index and browser queries; include single Han
            // characters as a fallback for compound technical terms.
            tokenize: (text: string) => {
              const normalized = text.normalize("NFKC").toLowerCase();
              const words = Array.from(
                new Intl.Segmenter("zh-CN", { granularity: "word" }).segment(
                  normalized,
                ),
              )
                .filter((s) => s.isWordLike)
                .map((s) => s.segment);
              return [
                ...new Set([
                  ...words,
                  ...(normalized.match(/\p{Script=Han}/gu) || []),
                ]),
              ];
            },
          },
          searchOptions: {
            combineWith: "AND",
            prefix: true,
            fuzzy: false,
            boost: { title: 5, titles: 3, text: 1 },
          },
        },
        translations: {
          button: { buttonText: "搜索全书", buttonAriaLabel: "搜索全书" },
          modal: {
            displayDetails: "显示摘要",
            resetButtonTitle: "清空搜索",
            backButtonTitle: "返回",
            noResultsText: "没有找到相关内容",
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭",
            },
          },
        },
      },
    },
    footer: {
      message: "面向开发者的开源 Agent 工程指南",
      copyright: "Apache-2.0 · 阿里云与社区贡献者共同维护",
    },
  },
  vite: {
    build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  },
});
