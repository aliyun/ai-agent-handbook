import { test, expect, Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { attr, parseHtml, parseXml, select, text } from "../.vitepress/html.mjs";
import { pages, readingOrder, englishReadingOrder, problemReadingOrder, englishProblemReadingOrder, englishSnapshot, englishSidebar, root } from "../.vitepress/book.mjs";

const sha = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const chapter = englishReadingOrder.find(page => page.originalHref === "/architecture/chapter-01.html")!;

async function switchLanguage(page: Page, language: string, mobile = false) {
  if (mobile) {
    await page.locator(".VPNavBarHamburger").click();
    await page.locator(".VPNavScreenTranslations button").click();
    await page.locator(".VPNavScreenTranslations").getByRole("link", { name: language, exact: true }).click();
  } else {
    await page.locator(".VPNavBarTranslations button").click();
    await page.locator(".VPNavBarTranslations").getByRole("link", { name: language, exact: true }).click();
  }
}

test("the English snapshot retains its published coverage and verifies original sources and assets", () => {
  const translatedRoutes = new Set(englishReadingOrder.map(article => article.originalHref));
  const pending = readingOrder.filter(article => !translatedRoutes.has(article.href));
  expect(pending.map(article => article.href)).toEqual([
    "/run/chapter-10/durable-harness-always-on.html",
    "/cases/rsi/",
    "/cases/rsi/architecture-tuning.html",
  ]);
  for (const article of pending) expect(pages.find(page => page.href === "/en" + article.href)?.translationPending).toBe(true);
  expect(englishReadingOrder.length + pending.length).toBe(readingOrder.length);
  expect(englishReadingOrder).toHaveLength(96);
  expect(englishSnapshot.sourceCommit).toBe("6c19de2e1bca6c9ef98a3adda43ba9ca2c9feccc");
  const hrefs = new Set(pages.map(page => page.href));
  for (const translated of englishReadingOrder) {
    expect(translated.href).toBe("/en" + translated.originalHref);
    const original = execFileSync("git", ["show", `${englishSnapshot.sourceCommit}:${translated.originalSource}`], { cwd: root });
    expect(sha(original)).toBe(translated.originalSha256);
    const source = readFileSync(path.join(root, translated.source), "utf8");
    expect(source).not.toMatch(/file:\/\/|\/Users\//);
    expect(translated.title).not.toMatch(/[\u4e00-\u9fff]/);
    expect(hrefs.has(translated.originalHref)).toBe(true);
  }
  for (const asset of englishSnapshot.assets)
    expect(sha(readFileSync(path.join(root, "public/en-assets", asset.name)))).toBe(asset.sha256);
  for (const item of englishSidebar) expect(item.text).not.toMatch(/[\u4e00-\u9fff]/);
  for (const page of pages.filter(page => page.href.startsWith("/en/")))
    expect(hrefs.has(page.href.slice(3))).toBe(true);
});

for (const width of [1440, 390]) {
  test(`A newly added Chinese article has an honest English language-switch landing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("run/chapter-10/durable-harness-always-on.html");
    await expect(page.locator(".vp-doc h1")).toContainText("02 近期开源的 Durable Harness");
    await switchLanguage(page, "English", width < 1280);
    await expect(page).toHaveURL(/\/en\/run\/chapter-10\/durable-harness-always-on\.html$/);
    await expect(page.locator(".vp-doc h1")).toHaveText("English Translation Not Yet Available");
    await expect(page.locator(".vp-doc")).toContainText("not included in the released English PDF");
    await expect(page.getByRole("link", { name: "Browse Chapter 10 in English" })).toHaveAttribute("href", /\/en\/run\/chapter-10\.html$/);
    await page.getByRole("link", { name: "Read the Chinese article" }).click();
    await expect(page).toHaveURL(/\/run\/chapter-10\/durable-harness-always-on\.html$/);
    await expect(page.locator(".vp-doc h1")).toContainText("02 近期开源的 Durable Harness");
  });
}

test("English visible content, heading metadata and image labels contain no untranslated Chinese or leaked markup", () => {
  let intentionalFilenameExamples = 0;
  for (const article of englishReadingOrder) {
    const content = select(parseHtml(readFileSync(path.join(root, article.source), "utf8")), ".translated-article");
    const actualHeadings = content.flatMap(section => select(section, "h2,h3,h4,h5,h6")).map(element => ({
      level: Number(element.name.slice(1)),
      title: text(element, ["header-anchor"]).replace(/\u200b/g, "").trim(),
      slug: attr(element, "id"),
    }));
    expect(actualHeadings, article.source).toEqual(article.headers);
    const hasClass = (node: any, name: string) => attr(node, "class")?.split(/\s+/).includes(name);
    function visit(node: any, insidePre = false) {
      if (["style", "script"].includes(node.name) || hasClass(node, "header-anchor")) return;
      if (node.type === "text") {
        const value: string = node.data;
        if (/\p{Script=Han}/u.test(value)) {
          const parent = node.parent;
          let next = parent?.next;
          while (next && !next.name) next = next.next;
          const intentional = article.source === "en/cases/chapter-25/agent-memory.md"
            && parent?.name === "code" && value === "按量退订流失口径.md"
            && hasClass(next, "translation-gloss") && text(next).includes("a Chinese filename meaning");
          expect(intentional, `${article.source}: ${value.slice(0, 160)}`).toBe(true);
          intentionalFilenameExamples++;
        }
        if (!insidePre) expect(value, article.source).not.toContain("**");
        expect(value, article.source).not.toMatch(/\[.*(?:Unclear|incomplete|truncated|possible(?: name)?) OCR|🔥/u);
      } else for (const child of node.children || []) visit(child, insidePre || node.name === "pre");
    }
    for (const section of content) {
      visit(section);
      for (const element of select(section, "[alt],[title],[aria-label]"))
        for (const attribute of ["alt", "title", "aria-label"])
          expect(attr(element, attribute) || "", article.source).not.toMatch(/\p{Script=Han}/u);
    }
  }
  expect(intentionalFilenameExamples).toBe(1);
  for (const asset of englishSnapshot.assets.filter(asset => asset.name.endsWith(".svg"))) {
    const svg = parseXml(readFileSync(path.join(root, "public/en-assets", asset.name), "utf8"));
    function visibleText(node: any): string {
      if (["style", "script"].includes(node.name)) return "";
      if (node.type === "text") return node.data;
      return (node.children || []).map(visibleText).join("");
    }
    expect(visibleText(svg), asset.name).not.toMatch(/\p{Script=Han}|🔥|\[.*(?:Unclear|incomplete|truncated|possible(?: name)?) OCR/u);
  }
});

test("English code examples preserve numeric values and line boundaries from the published translation baseline", () => {
  test.setTimeout(60000);
  for (const article of englishReadingOrder) {
    const previous = execFileSync("git", ["show", `8739093412b78259dca131e05796db374f4ed1b2:${article.source}`], { cwd: root, maxBuffer: 16 * 1024 * 1024 }).toString();
    const current = readFileSync(path.join(root, article.source), "utf8");
    const codeShape = (html: string) => select(parseHtml(html), ".translated-article pre").map(element => {
      const value = text(element);
      return { numbers: value.match(/\d+(?:\.\d+)?/g) || [], lines: value.split("\n").length };
    });
    expect(codeShape(current), article.source).toEqual(codeShape(previous));
  }
});

test("English figure language review is bound to every current image hash", () => {
  const review = JSON.parse(readFileSync(path.join(root, "en/figure-review.json"), "utf8"));
  expect(review.assets).toHaveLength(englishSnapshot.assets.length);
  for (const asset of englishSnapshot.assets) {
    const verified = review.assets.find((entry: any) => entry.name === asset.name);
    expect(verified, asset.name).toBeDefined();
    expect(verified.sha256, asset.name).toBe(asset.sha256);
    expect(verified.status, asset.name).toBe("reviewed");
    for (const label of verified.addedLabels || []) expect(label).not.toMatch(/\p{Script=Han}|Unclear OCR/u);
  }
  expect(review.unresolved).toEqual([]);
});

for (const width of [1440, 390]) {
  test(`English TASTIEN feedback tuple and outline regression at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(() => localStorage.setItem("vitepress-theme-appearance", "dark"));
    await page.goto("en/cases/chapter-27/tastien.html");
    const heading = page.getByRole("heading", { level: 3, name: /3\. AI Feedback Loop/ });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toContainText("(context, human-recorded root cause, evaluation)");
    await expect(heading).not.toContainText("**");
    await expect(page.locator(".translated-article pre")).not.toContainText("事件ID");
    await expect(page.locator(".translated-article pre")).toContainText('ai_accuracy: "Accurate/Inaccurate"');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width >= 1280) await expect(page.locator(".VPDocAsideOutline")).toContainText("human-recorded root cause");
    await page.screenshot({ path: `test-results/english-tastien-${width}-dark.png` });
  });
}

for (const width of [1440, 390]) {
  test(`Repaired English figure labels and keys remain readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("en/cases/chapter-27/chanjet.html");
    const figure = page.locator('img[src*="764f47dbb3f4a08d"]');
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(() => figure.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    const key = page.locator('table[data-image-name="764f47dbb3f4a08d-en-optimized-00.jpg"]');
    await expect(key).toContainText("Website / Welcome page / Center / Production");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/english-repaired-figure-${width}.png` });
  });
}

test("English search index includes every translated reading article and all 51 problem details", async () => {
  expect(englishProblemReadingOrder).toHaveLength(51);
  expect(englishProblemReadingOrder.map(page => [page.problemId, page.href])).toEqual(
    problemReadingOrder.map(page => [page.problemId, "/en" + page.href]),
  );
  const directory = path.join(root, ".vitepress/dist/assets/chunks");
  const file = readdirSync(directory).find(name => name.startsWith("@localSearchIndexen."))!;
  const index = JSON.parse((await import(pathToFileURL(path.join(directory, file)).href)).default);
  const indexedPages = new Set(Object.values(index.documentIds).map((id: string) => id.split("#")[0]));
  const base = process.env.SITE_BASE || "/ai-agent-handbook/";
  expect(indexedPages.has(base + "en/problems/"), "Engineering Problem Library search entry").toBe(true);
  const articles = [...englishReadingOrder, ...englishProblemReadingOrder];
  for (const article of articles) {
    expect(indexedPages.has(base + article.href.slice(1)), article.href).toBe(true);
  }
  expect(index.documentCount).toBeGreaterThan(articles.length);
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"]) {
    test(`English homepage and two-way language navigation at ${width}px in ${theme}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      await page.goto("");
      if (width >= 1280) {
        const language = await page.locator(".VPNavBarTranslations").boundingBox();
        const appearance = await page.locator(".VPNavBarAppearance").boundingBox();
        expect(language!.x).toBeLessThan(appearance!.x);
      }
      await expect(page.locator(".hb-host")).toHaveAttribute("data-page", "home");
      await switchLanguage(page, "English", width < 1280);
      await expect(page).toHaveURL(/\/en\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      const base = process.env.SITE_BASE || "/ai-agent-handbook/";
      const home = page.locator(".hb-landing");
      await expect(home.getByRole("heading", { name: "Build agents you can rely on." })).toBeVisible();
      await expect(home.getByRole("group", { name: "Agent Engineering Problem Map" })).toBeVisible();
      await expect(home.getByRole("link", { name: "Explore problems", exact: true })).toHaveAttribute("href", base + "en/problems/");
      await expect(home.getByRole("link", { name: "Read white paper", exact: true })).toHaveAttribute("href", base + "en/contents.html");
      await expect(home.getByRole("link", { name: "Labs (Chinese)", exact: true })).toHaveAttribute("href", base + "challenges/");
      await expect(home.getByRole("link", { name: "Games (Chinese)", exact: true })).toHaveAttribute("href", base + "games/");
      await expect(home.getByRole("link", { name: "Table of contents", exact: true })).toHaveAttribute("href", base + "en/contents.html");
      await expect(home.getByRole("link", { name: /Agent developer survey/ })).toHaveAttribute("href", base + "en/survey.html");
      await expect(home.locator(".hb-part").first()).toContainText("Architecture");
      await expect(page.locator(".VPNavBarTitle .title")).toHaveAttribute("href", base + "en/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/english-home-${width}-${theme}.png` });
      await page.getByRole("link", { name: "Start reading" }).click();
      await expect(page).toHaveURL(/\/en\/preface\.html$/);
      await expect(page.locator(".vp-doc h1")).toHaveText(englishReadingOrder[0].title);
      await expect(page.getByRole("button", { name: "Print this page" })).toBeVisible();
      await switchLanguage(page, "简体中文", width < 1280);
      await expect(page).toHaveURL(/\/preface\.html$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
      await expect(page.locator(".vp-doc h1")).toHaveText(readingOrder[0].title);
      expect(errors).toEqual([]);
    });
  }
}

for (const width of [390, 1100, 1440]) {
  test(`homepage map deep link survives language navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const base = process.env.SITE_BASE || "/ai-agent-handbook/";
    const state = "?page=map&id=Q01&q=refund";
    await page.goto(state);
    await expect(page.locator(".details > .card-meta .qid")).toHaveText("Q01");
    if (width === 390) {
      await page.locator(".VPNavBarHamburger").click();
      await page.locator(".VPNavScreenTranslations button").click();
    } else if (width === 1100) await page.locator(".VPNavBarExtra button").first().click();
    else await page.locator(".VPNavBarTranslations button").click();
    const menu = page.locator(width === 390 ? ".VPNavScreenTranslations" : width === 1100 ? ".VPNavBarExtra" : ".VPNavBarTranslations");
    const en = menu.getByRole("link", { name: "English", exact: true });
    await expect(en).toHaveAttribute("href", base + "en/" + state);
    await en.click();
    await expect(page).toHaveURL(new RegExp("/en/\\?page=map&id=Q01&q=refund$"));
    await expect(page.locator(".details > .card-meta .qid")).toHaveText("Q01");
    await expect(page.locator(".details").getByRole("link", { name: "Full answer" })).toHaveAttribute("href", base + "en/problems/q01-refund-timeout.html");
    await page.locator(".map-actions").getByRole("button", { name: "Home", exact: true }).click();
    const hero = page.locator(".hero");
    await expect(hero.getByRole("heading", { name: "AI Agent Handbook", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 1100) {
      const links = page.locator(".hb-nav a");
      const brand = (await page.locator(".VPNavBarTitle").boundingBox())!;
      const first = (await links.first().boundingBox())!;
      const last = (await links.last().boundingBox())!;
      const search = (await page.locator(".VPNavBarSearch button").boundingBox())!;
      expect(first.x).toBeGreaterThanOrEqual(brand.x + brand.width + 12);
      expect(search.x).toBeGreaterThanOrEqual(last.x + last.width + 12);
      expect(search.x + search.width).toBeLessThan(width);
    }
  });
}

test("the English Practice menu fits at tablet width and links to the correct locales", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto("en/");
  await expect(page.locator(".hb-host")).toHaveAttribute("data-page", "home");
  const nav = page.locator(".VPNavBarMenu");
  const practice = nav.getByRole("button", { name: "Practice", exact: true });
  await practice.press("Enter");
  const base = process.env.SITE_BASE || "/ai-agent-handbook/";
  const items = [
    ["Engineering Problem Library", "en/problems/"],
    ["Online Engineering Labs (Chinese)", "challenges/"],
    ["Games (Chinese)", "games/"],
  ];
  for (const [name, route] of items) {
    const link = nav.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", base + route);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("localized About pages retain their project illustrations", async ({ page }) => {
  const base = process.env.SITE_BASE || "/ai-agent-handbook/";
  await page.goto("about.html");
  const chinese = page.locator(".vp-doc");
  for (const [name, alt] of [["handbook-guide-tutorials-2026.png", /项目架构.*教程/], ["handbook-atlas-2026.webp", /难题分布图/]] as const) {
    const figure = chinese.locator(`img[src="${base}${name}"]`);
    await expect(figure).toHaveAttribute("alt", alt);
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(() => figure.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
  await expect(chinese).not.toContainText("失败案例库");
  await page.goto("en/about.html");
  const english = page.locator(".vp-doc");
  for (const [name, alt, route] of [
    ["handbook-guide-tutorials-2026.png", /project map.*tutorials/, "en/"],
    ["handbook-atlas-2026.webp", /engineering problem map/, "en/problems/"],
  ] as const) {
    const figure = english.locator(`img[src="${base}${name}"]`);
    await expect(figure).toHaveAttribute("alt", alt);
    await expect(figure.locator("..")).toHaveAttribute("href", `https://aliyun.github.io/ai-agent-handbook/${route}`);
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(() => figure.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
  const modules = english.locator("table").first().locator("tbody td:first-child a");
  const expectedModules = [
    ["Tutorials", "en/reading-guide.html"],
    ["Engineering Problem Library", "en/problems/"],
    ["Engineering Labs (in Chinese)", "challenges/"],
    ["Agent Evolution Adventure", "games/?lang=en"],
    ["Case Studies", "en/cases/"],
    ["Toolkit & Skills", "en/#tools"],
  ];
  await expect(modules).toHaveText(expectedModules.map(([name]) => name));
  for (const [index, [, route]] of expectedModules.entries()) {
    await expect(modules.nth(index)).toHaveAttribute("href", `https://aliyun.github.io/ai-agent-handbook/${route}`);
  }
  await expect(english.locator("h2")).toHaveText([
    /Project Overview/, /Tutorial Contents/, /Engineering Problem Library/, /Contributing/, /Contributors/,
  ]);
  await expect(english.locator('#tutorial-contents > [id="_3-table-of-contents"]')).toHaveCount(1);
  await expect(english.locator('#tutorial-contents > [id="table-of-contents"]')).toHaveCount(1);
  await expect(english.getByRole("heading", { name: /Roadmap|Failure Case Library/ })).toHaveCount(0);
});

test("English contents, corresponding chapter anchors and local search", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("en/contents.html");
  await expect(page.locator("h1")).toHaveText("Table of Contents");
  await expect(page.locator(".contents-part")).toHaveCount(7);
  await page.locator(`.book-contents a[href$="${chapter.href}"]`).click();
  await expect(page.locator(".vp-doc h1")).toHaveText(chapter.title);
  await expect(page.locator(".VPDocAsideOutline")).toContainText("On this page");
  const heading = chapter.headers.find(heading => heading.level === 2)!;
  await page.goto("en/architecture/chapter-01.html#" + encodeURIComponent(heading.slug));
  await switchLanguage(page, "简体中文");
  await expect(page).toHaveURL(new RegExp("/architecture/chapter-01\\.html#"));
  expect(decodeURIComponent(new URL(page.url()).hash.slice(1))).toBe(heading.slug);
  await switchLanguage(page, "English");
  await expect(page).toHaveURL(/\/en\/architecture\/chapter-01\.html#/);
  await page.getByRole("button", { name: "Search the book" }).click();
  await page.locator("#localsearch-input").fill("probabilistic");
  const result = page.locator(".VPLocalSearchBox .result").first();
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute("href", /\/en\//);
});

test("English figures load and retain the translated label keys", async ({ page }) => {
  const article = englishReadingOrder.find(page => page.imageCount >= 3)!;
  await page.goto(article.href.slice(1));
  const images = page.locator(".vp-doc img");
  await expect(images).toHaveCount(article.imageCount);
  for (const image of (await images.all()).slice(0, 3)) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
  await images.first().click();
  await expect(page.getByRole("dialog", { name: "Image preview" })).toBeVisible();
  await page.getByRole("button", { name: "Close image preview" }).click();
});
