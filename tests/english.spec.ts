import { test, expect, Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pages, readingOrder, englishReadingOrder, englishSnapshot, englishSidebar, root } from "../.vitepress/book.mjs";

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

test("the English snapshot covers every reading entry and verifies original sources and assets", () => {
  expect(englishReadingOrder).toHaveLength(readingOrder.length);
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

test("English search index includes every translated reading article", async () => {
  const directory = path.join(root, ".vitepress/dist/assets/chunks");
  const file = readdirSync(directory).find(name => name.startsWith("@localSearchIndexen."))!;
  const index = JSON.parse((await import(pathToFileURL(path.join(directory, file)).href)).default);
  const indexedPages = new Set(Object.values(index.documentIds).map((id: string) => id.split("#")[0]));
  const base = process.env.SITE_BASE || "/ai-agent-handbook/";
  for (const article of englishReadingOrder) expect(indexedPages.has(base + article.href.slice(1))).toBe(true);
  expect(index.documentCount).toBeGreaterThan(englishReadingOrder.length);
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
      await switchLanguage(page, "English", width < 1280);
      await expect(page).toHaveURL(/\/en\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator(".hero-subtitle")).toHaveText("From model capabilities to reliable Agent systems");
      await expect(page.locator(".hero-description")).toContainText("enterprise Agent engineering");
      await expect(page.locator(".book-cover")).toContainText("Agent Engineering");
      await expect(page.locator(".part-card").first()).toContainText("Architecture");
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
