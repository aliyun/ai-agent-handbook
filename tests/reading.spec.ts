import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pages, parts, readingOrder, sidebar, root, readSource, resolveBookLink, normalizeTitle } from "../.vitepress/book.mjs";
import { legacyHeadingIds } from "../.vitepress/markdown.mjs";

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/repos/aliyun/ai-agent-handbook', route => route.abort());
  await page.route('https://img.shields.io/github/stars/aliyun/ai-agent-handbook?label=', route => route.abort());
});

const usageTopic = () => parts.find(part => part.id === "cases")!.pages.find(page => page.chapter === "agent-usage-experience")!;
const sha256 = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const novemberSurveyTitle = "AI Agent 开发者调研报告（2026年11月）";
const novemberSurveyImageHashes = [
  "17dfbfec7b31b11909199ab930a146f26860f962219103c1346750bbad16b1a9",
  "5ed841a6dd19327d66c2baeabb40255a3e19a673023ca38f5c8aa633717238fc",
  "b7e5edc607626ae41782093fefc04d9e50a98a1f661d744037a71404371720da",
  "27c66d1dbb67be248b65d53f2600d78104adb8f45d7412e154f2594f44e5cfd0",
  "1ca0086d00561bb4339aeabe616c5a352f53443cdebfcdffced9655a4897b601",
  "f920c099b6606fba09994e89925e41e6f4ff3cfa89cf046e2a33cec969604a79",
  "201b24c28e016487e958660050246d4522ca2968c99459dbc5d86af654784dd8",
  "145a1ad5730e99c082c6ea6f534e6e295f4ae5b3e685130e3052da5546a97252",
  "d7e20062810884db0d3a6a1fcf008872469a37f72f4dfbb8d31d0c0fc32e05f3",
  "2673872d8fc16dbef8be517c7fc0dee5de60198e2596f22fddb385d91f3bb915",
  "988f80681bb6ffd619bc1792b9dba7c92b886762ae09f28c25122de53061cf48",
  "9a89d8dc5d50714da9f4bedca0ff554c97d2bb22be11debfe59a57d8bed08d32",
];

test("November survey preserves source prose, static charts and the archived edition", () => {
  const current = pages.find(page => page.source === "00-preface/2026-agent-survey-report.md")!;
  expect(current.href).toBe("/survey.html");
  expect(current.title).toBe(novemberSurveyTitle);
  const source = readSource(current.source);
  expect(sha256(source)).toBe("4072793620154f69a2525781083d897c2b897cc9c20b294f26f80aa9913db87c");
  expect(source).not.toContain("## 调研说明");
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  // Normalize only chart extensions to compare all prose with the original import.
  const originalBody = body.replace(/(\/2026-11\/\d{2}_[a-z_]+)\.png/g, "$1.gif");
  expect(sha256(originalBody.replaceAll("(../assets/imgs/", "(assets/imgs/"))).toBe("45b2a3d51ec9868bc82552392cb1c3e957ed27cdc91eae701c49c2216105b73b");
  expect(body.match(/^## /gm)).toHaveLength(8);
  expect(body.match(/^### /gm)).toHaveLength(18);
  const images = Array.from(body.matchAll(/!\[([^\]]+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(12);
  images.forEach((match, index) => {
    const bytes = readFileSync(path.resolve(root, path.dirname(current.source), match[2]));
    expect(sha256(bytes)).toBe(novemberSurveyImageHashes[index]);
    if (index > 0) {
      expect(match[2]).toMatch(/\.png$/);
      expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      for (let offset = 8; offset < bytes.length; offset += bytes.readUInt32BE(offset) + 12) {
        expect(bytes.subarray(offset + 4, offset + 8).toString()).not.toBe("acTL");
      }
    }
  });
  const archive = pages.find(page => page.source === "00-preface/2026-original.md")!;
  expect(archive.href).toBe("/survey/archive/2026-original.html");
  expect(archive.title).toBe("2026 Agent 开发者调研报告（1月-7月）");
  expect(readSource("README.md")).toContain("[2026 Agent 开发者调研报告（1月-7月）](./00-preface/2026-original.md)");
  expect(readSource("README_EN.md")).toContain("2026 Agent Developer Survey Report (January–July)");
  expect(sha256(readSource(archive.source))).toBe("13c0723f6dc324384c39354b07400cab217d720cbc3d1420ae28b60e3e0ec15a");
  const restored = readSource(archive.source)
    .replace(/^# 2026 Agent 开发者调研报告（1月-7月）\n\n> 本页保留1月-7月报告。最新报告请阅读 \[2026年11月版\]\(\.\/2026-agent-survey-report\.md\)。\n/, "# 2026 Agent 开发者调研报告\n")
    .replaceAll("(../assets/imgs/", "(assets/imgs/");
  expect(sha256(restored.replace(/[ \t]+$/gm, ""))).toBe("4b8308c4b95fde4d8bc46c9d59b38fad6da6bee0795be7af87bbfe437514c98e");
  expect(resolveBookLink("./2026-agent-survey-report.md", archive.source)).toBe(current.href);
  expect(resolveBookLink("./2026-original.md", current.source)).toBe(archive.href);
  const openingRoutes = ["/preface.html", "/preface/putting-intelligence-to-work.html", current.href, archive.href];
  expect(readingOrder.slice(0, 5).map(page => page.href)).toEqual([...openingRoutes, "/architecture/"]);
  expect(sidebar[0].items.slice(1).map(item => item.link)).toEqual(openingRoutes);
  const readmeLinks = {
    "README.md": ["./00-preface/智以致用", "./00-preface/2026-agent-survey-report.md", "./00-preface/2026-original.md", "./01-architecture/"],
    "README_EN.md": [...openingRoutes, "/architecture/"].map(route => `](https://aliyun.github.io/ai-agent-handbook/en${route})`),
  };
  for (const [name, markers] of Object.entries(readmeLinks)) {
    const heading = name === "README.md" ? /^## 教程目录$/m : /^## Tutorial Contents$/m;
    const contents = readSource(name).split(heading)[1]?.split(/^## /m)[0] || "";
    const offsets = markers.map(marker => {
      expect(contents, `${name} contents includes ${marker}`).toContain(marker);
      return contents.indexOf(marker);
    });
    expect(offsets, `${name} reading order`).toEqual([...offsets].sort((a, b) => a - b));
  }
  expect(readSource("README.md")).toContain(`[${novemberSurveyTitle}](./00-preface/2026-agent-survey-report.md)`);
  expect(readSource("README_EN.md")).toContain("AI Agent Developer Survey Report (November 2026)");
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`November survey static charts at ${width}px in ${theme} theme`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      await page.goto("");
      const survey = page.getByRole("link", { name: /2026 年 11 月.*Agent 开发者调研/ });
      await expect(survey).toHaveAttribute("href", /\/survey\.html$/);
      await survey.click();
      const content = page.locator(".vp-doc");
      await expect(content.locator("h1")).toHaveText(novemberSurveyTitle);
      await expect(page.locator(".pager-link.prev")).toHaveAttribute("href", /preface\/putting-intelligence-to-work\.html$/);
      await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /survey\/archive\/2026-original\.html$/);
      await expect(content.locator("h2")).toHaveCount(9);
      await expect(content.locator("h3")).toHaveCount(18);
      await expect(content.locator("img")).toHaveCount(12);
      const text = await content.evaluate(el => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelector("h1")?.remove();
        clone.querySelector('a[href$="/survey/archive/2026-original.html"]')?.closest("p")?.remove();
        const related = Array.from(clone.querySelectorAll("h2")).find(heading => heading.textContent?.startsWith("延伸阅读"));
        if (related) {
          while (related.nextSibling) related.nextSibling.remove();
          related.remove();
        }
        clone.querySelectorAll(".header-anchor").forEach(node => node.remove());
        return (clone.textContent || "").replace(/\s+/gu, "");
      });
      expect(text.length).toBe(4748);
      expect(sha256(text)).toBe("f203a0aa7876461bab1a2d40d796359c0a03916017925ff2fbeed7ef0a0fab55");
      for (const [index, image] of (await content.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        const response = await page.request.get((await image.getAttribute("src"))!);
        expect(response.status()).toBe(200);
        expect(sha256(await response.body())).toBe(novemberSurveyImageHashes[index]);
        if (index > 0) expect(response.headers()["content-type"]).toContain("image/png");
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      await expect(content.locator('img[src$=".gif"]')).toHaveCount(0);
      const staticImage = content.locator("img").nth(1);
      await staticImage.scrollIntoViewIfNeeded();
      const initialFrame = sha256(await staticImage.screenshot());
      expect(sha256(await staticImage.screenshot())).toBe(initialFrame);
      await staticImage.click();
      await expect(page.getByRole("dialog", { name: "图片预览" })).toBeVisible();
      await expect(page.locator(".image-viewer > img")).toHaveAttribute("src", /\.png$/);
      await page.getByRole("button", { name: "关闭图片预览" }).click();
      await content.locator("img").nth(11).scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/survey-november-last-chart-${width}-${theme}.png` });
      await content.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/survey-november-top-${width}-${theme}.png` });
      await content.locator('a[href$="/survey/archive/2026-original.html"]').click();
      await expect(content.locator("h1")).toHaveText("2026 Agent 开发者调研报告（1月-7月）");
      await expect(content.locator("img")).toHaveCount(10);
      await expect(content).toContainText("1906");
      await expect(page.locator(".pager-link.prev")).toHaveAttribute("href", /\/survey\.html$/);
      await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /\/architecture\/$/);
      await content.locator('a[href$="/survey.html"]').first().click();
      await expect(content.locator("h1")).toHaveText(novemberSurveyTitle);
      await page.goto("contents.html");
      expect(await page.locator(".contents-intro a").evaluateAll(links => links.map(link => new URL((link as HTMLAnchorElement).href).pathname.replace(/^\/ai-agent-handbook/, "")))).toEqual([
        "/preface.html", "/preface/putting-intelligence-to-work.html", "/survey.html", "/survey/archive/2026-original.html",
      ]);
      await expect(page.locator(".contents-part").first().locator("h2")).toContainText("架构篇");
      expect(errors).toEqual([]);
    });
  }
}

const rsiTopic = () => parts.find(part => part.id === "cases")!.pages.find(page => page.chapter === "rsi")!;
const rsiImageHashes = [
  "779bef256600d9b013f8cee690af42a074a506cc3186682b5bda210e335d70aa",
  "facf22165ea2efaade59c08dc15c2eeea4cdd40643b82eb50f41bb2a6b8d1761",
  "3ab6e9125d61baaa7256020ace64ae32381e643e302386ac34307be41112bfc8",
  "f6ee1363255b363166af317190590930d3747f1dbca965d3c17c4daebf3998b6",
  "0e3de9d204488eaa38dae3268ff54dffa0d7988c4ab4068f31d0e6482267fc55",
  "724345d85424fc345ea38bd25682e89f1125b01225115e38bab98dbe0c4d2d80",
  "abe63be435f38780a13aa335da06fd45ddd876fdbcc7cbfda5141ad3836982f9",
  "f621d01a1432b67af528fd0355aaef9dba38b59c1704edc555189e43d154208b",
  "f18b83ebafaa963acd1349d3c837c5c70698cde9d1c533375b7cb78e2b8685e6",
];

test("RSI topic preserves the draft prose, figures and references without editor credentials", () => {
  const topic = rsiTopic();
  expect(topic.title).toBe("RSI 专题");
  expect(topic.href).toBe("/cases/rsi/");
  expect(topic.children).toHaveLength(1);
  expect(resolveBookLink("06-case-study/RSI 专题/", "README.md")).toBe(topic.href);
  const article = topic.children[0];
  expect(path.basename(article.source, ".md")).toBe(article.title);
  const source = readSource(article.source);
  expect(source).not.toMatch(/token=|cgi-bin\/appmsg|contenteditable|data-source-index|\/Users\//);
  expect(source).not.toMatch(/^>.*(?:来源|作者|发布于)/m);
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  expect(sha256(body)).toBe("aeb53d0585e6e53e8b1402cb71f7a54526ac76252b27c4b14e275d22f69eef4e");
  expect(body.match(/^## /gm)).toHaveLength(8);
  expect(body.match(/^### /gm)).toHaveLength(4);
  expect(body).toContain("比较主观，非权威指南");
  expect(body).toContain("sn=c63fe432401ab8204b83780528b36db0");
  const images = Array.from(body.matchAll(/!\[原文配图 (\d+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(9);
  images.forEach((match, index) => {
    expect(Number(match[1])).toBe(index + 1);
    expect(sha256(readFileSync(path.resolve(root, path.dirname(article.source), match[2])))).toBe(rsiImageHashes[index]);
  });
  expect(readSource("README.md")).toContain("RSI 专题");
  expect(readSource("06-case-study/README.md")).toContain(article.title);
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`RSI topic and article at ${width}px in ${theme} theme`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      const topic = rsiTopic();
      const article = topic.children[0];
      for (const route of ["contents.html", "cases/"]) {
        await page.goto(route);
        await expect(page.locator(`.vp-doc a[href$="${topic.href}"]`)).toContainText(topic.title);
        await expect(page.locator(`.vp-doc a[href$="${article.href}"]`)).toContainText(article.title);
      }
      await page.goto(topic.href.slice(1));
      await expect(page.locator(".vp-doc h1")).toHaveText(topic.title);
      await expect(page.locator(".case-index a")).toHaveCount(1);
      await page.locator(".case-index a").click();
      const content = page.locator(".vp-doc");
      await expect(content.locator("h1")).toHaveText(article.title);
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/cases\/rsi\/$/);
      await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/outlook\/$/);
      await expect(content.locator("h2")).toHaveCount(8);
      await expect(content.locator("h3")).toHaveCount(4);
      await expect(content.locator("img")).toHaveCount(9);
      const text = await content.evaluate(el => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelector("h1")?.remove();
        clone.querySelectorAll(".header-anchor").forEach(node => node.remove());
        return (clone.textContent || "").replace(/\s+/gu, "");
      });
      expect(text).toHaveLength(16213);
      expect(sha256(text)).toBe("a18d204b693bcbf77f936572a87b22e8703eaae4aece4cee5d4e3fbb51f1f77d");
      for (const [index, image] of (await content.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 1080 && el.naturalHeight === 608)).toBe(true);
        const response = await page.request.get((await image.getAttribute("src"))!);
        expect(response.status()).toBe(200);
        expect(sha256(await response.body())).toBe(rsiImageHashes[index]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await content.locator("img").last().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/rsi-figure-${width}-${theme}.png` });
      await content.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/rsi-top-${width}-${theme}.png` });
      for (const route of ["en/cases/rsi/", "en/cases/rsi/architecture-tuning.html"]) {
        await page.goto(route);
        await expect(page.locator(".vp-doc h1")).toHaveText("English Translation Not Yet Available");
        await expect(page.locator(".vp-doc")).toContainText("not included in the released English PDF");
      }
      await page.getByRole("link", { name: "Read the Chinese article" }).click();
      await expect(content.locator("h1")).toHaveText(article.title);
      expect(errors).toEqual([]);
    });
  }
}

const usageImageHashes = [
  "864e23aa0a5ecafce3e4228e14ec6fbc20e2070cd40238fbd60783e531991515",
  "9d586d50e80a96f0bf119133863140a5ced8a204df80d1783187c821f0b38ee0",
  "03e6567b64dfeef309b2aec723cd90b0999830d32e0b7fa4c4a7ed4d1e34919c",
  "40993bedff46decdcaa11df9909778ac69e015c902dfa3e09b5859d9f1ba3e74",
  "2cdb9afb76f9015b42a57e5d1dee9a3c7c34043c6c4e1e4130e463506eb8cc64",
  "8b0518008589e67ace23730740ed8315796a9c06aff547503f17ba3e3237c33e",
  "5fb65052e23d2dfa8e49814bdca026d6409b772c064ab0d97e01f69a8c5ac634",
  "f4bbc1e86417f692cb1cebd91453eae388b04593c22cb0b636add429d9f7e48c",
  "b19b9d99b60bacc2532c449852d62a5e31cad81c06c52d360aa2f0af367c280a",
  "4a3c25864242d05ab83a1bc9429758d729628a5c9ccd06d2dfa93ae05a77df55",
  "9e81c45bffe06adf71d4951da07531b9546439e56c1b81a750431b300d085bd0",
  "60db649f5b625092703dff159ab803875bccf9d2a6e1ba99e631451f554cca2f",
];

test("agent usage topic preserves retained prose and images after requested removals", () => {
  const topic = usageTopic();
  expect(topic.title).toBe("Agent 使用经验专题");
  expect(topic.href).toBe("/cases/agent-usage-experience/");
  expect(topic.children).toHaveLength(1);
  expect(resolveBookLink(`${topic.sourceDirectory}/`, "README.md")).toBe(topic.href);
  const article = topic.children[0];
  expect(article.href).toBe("/cases/agent-usage-experience/output-readability.html");
  expect(path.basename(article.source, ".md")).toBe(article.title);
  const source = readSource(article.source);
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  expect(source).not.toContain("> 作者：飞雪谈AI");
  expect(body).not.toContain("前段时间，我写了一些关于");
  expect(body).not.toContain("output-readability/image-001.png");
  expect(body).not.toContain("都读到这里了，不妨点个");
  expect(sha256(body)).toBe("dd0cd8cc14e41872b2b1ca888f2533d2c969a121ede14bab5af49ccde70c89d9");
  expect(body.match(/^\\\[\d\\\]/gm)).toHaveLength(8);
  const notes = source.split("<!-- 原文正文结束 -->")[1];
  expect(notes.match(/^### \[\d\]/gm)).toHaveLength(8);
  expect(notes).toContain("不是一般回答的输出解码");
  expect(notes).toContain("没有对应实验证据");
  const images = Array.from(body.matchAll(/!\[原文配图 (\d+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(12);
  images.forEach((match, index) => {
    expect(Number(match[1])).toBe(index + 2);
    const bytes = readFileSync(path.resolve(root, path.dirname(article.source), match[2]));
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(sha256(bytes)).toBe(usageImageHashes[index]);
  });
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`agent usage article at ${width}px in ${theme} theme`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      const topic = usageTopic();
      const article = topic.children[0];
      for (const route of ["contents.html", "cases/"]) {
        await page.goto(route);
        await expect(page.locator(`.vp-doc a[href$="${topic.href}"]`)).toContainText(topic.title);
        await expect(page.locator(`.vp-doc a[href$="${article.href}"]`)).toHaveText(article.title);
      }
      await page.goto(topic.href.slice(1));
      await expect(page.locator(".vp-doc h1")).toHaveText(topic.title);
      await expect(page.locator(".case-index a")).toHaveCount(1);
      await page.locator(".case-index a").click();
      await expect(page.locator(".vp-doc h1")).toHaveText(article.title);
      await expect(page.locator(`.VPSidebar a[href$="${article.href}"]`)).toContainText(article.title);
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
        "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + article.source.split("/").map(encodeURIComponent).join("/"),
      );
      await expect(page.locator(".vp-doc blockquote")).toHaveCount(0);
      await expect(page.locator(".vp-doc")).not.toContainText("前段时间，我写了一些关于");
      await expect(page.locator('.vp-doc img[src*="output-readability/image-001"]')).toHaveCount(0);
      const originalText = await page.locator(".vp-doc").evaluate(el => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelector("h1")?.remove();
        const notes = Array.from(clone.querySelectorAll("h2")).find(heading => heading.textContent?.startsWith("引用核对说明"));
        if (!notes) throw new Error("Missing separate citation notes");
        while (notes.nextSibling) notes.nextSibling.remove();
        notes.remove();
        clone.querySelectorAll(".header-anchor").forEach(anchor => anchor.remove());
        return (clone.textContent || "").replace(/\s+/gu, "");
      });
      expect(sha256(originalText)).toBe("1a9b6942bbd9f51101c6d0015644095347a6669a4222cc5a712a4cb47540b0d0");
      const images = page.locator(".vp-doc img");
      await expect(images).toHaveCount(12);
      for (let index = 0; index < 12; index++) {
        const image = images.nth(index);
        await expect(image).toHaveAttribute("alt", `原文配图 ${index + 2}`);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 1080)).toBe(true);
        const response = await page.request.get((await image.getAttribute("src"))!);
        expect(response.status()).toBe(200);
        expect(sha256(await response.body())).toBe(usageImageHashes[index]);
      }
      await page.locator(".vp-doc h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/agent-usage-top-${width}-${theme}.png` });
      await images.nth(1).scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/agent-usage-figure-${width}-${theme}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator("html").evaluate(el => el.classList.contains("dark"))).toBe(theme === "dark");
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/cases\/agent-usage-experience\/$/);
      await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/cases\/rsi\/$/);
      expect(errors).toEqual([]);
    });
  }
}

test("decision-model filenames, navigation and stable routes match H1", async ({ page }) => {
  const topic = pages.filter(p => p.source.startsWith("06-case-study/决策模型专题/"));
  expect(topic.map(p => p.route)).toEqual([
    "cases/jev/deep-dive",
    "cases/jev/harness-decisions",
    "cases/jev/agentcore-ticket-triage",
    "cases/jev/hiroute",
    "cases/jev/hiroute-local-d3",
    "cases/jev/decision-model-evals",
    "cases/jev/agenticops-decision-models",
  ]);
  expect(readdirSync(path.join(root, "06-case-study/决策模型专题")).filter(name => name.endsWith(".md"))).toHaveLength(topic.length);
  await page.goto("cases/jev/");
  for (const article of topic) {
    expect(path.basename(article.source, ".md")).toBe(article.title);
    await expect(page.locator(`.case-index a[href$="${article.route}.html"]`)).toContainText(article.title);
  }
  await page.goto("cases/index.html");
  for (const article of topic) {
    await expect(page.locator(`.vp-doc a[href$="${article.route}.html"]`)).toHaveText(article.title);
  }
  for (const article of topic) {
    const response = await page.goto(article.route + ".html");
    expect(response?.status()).toBe(200);
    await expect(page.locator(".vp-doc h1")).toHaveText(article.title);
    await expect(page.locator(`.VPSidebar a[href$="${article.route}.html"]`)).toContainText(article.title);
    await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
      "href",
      "https://github.com/aliyun/ai-agent-handbook/edit/main/" + article.source.split("/").map(encodeURIComponent).join("/"),
    );
  }
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`chapter 01 plain-language text and old links at ${width}px in ${theme} theme`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      await page.goto("architecture/chapter-01.html");
      const doc = page.locator(".vp-doc");
      await expect(doc.locator("h1")).toContainText("第 01 章");
      await expect(doc.locator("h2,h3")).toHaveCount(17);
      await expect(doc.locator("table")).toHaveCount(5);
      const shapes = doc.locator("table").nth(1);
      const shapeRegion = doc.locator(".chapter-01-shapes-table");
      await expect(shapeRegion).toHaveAttribute("tabindex", "0");
      expect(await shapeRegion.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      expect(await shapes.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(1000);
      await expect(shapes.locator("tbody tr")).toHaveCount(6);
      await expect(shapes.locator("tbody tr").nth(4).locator("td").first()).toHaveText("Long-Horizon Agent");
      await expect(shapes.locator("tbody tr").nth(5).locator("td").first()).toHaveText("Multi-Agent");
      await expect(doc).toContainText("Agent = Model + Harness");
      await expect(doc).toContainText("共享平台不决定业务任务具体怎么做，也不定义业务成功标准");
      await expect(doc).not.toContainText("持有任务循环");
      await expect(doc).not.toContainText("概率性认知核心");
      const image = doc.locator("img");
      await expect(image).toHaveCount(1);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      const aliases = Object.entries(legacyHeadingIds["/architecture/chapter-01.html"]);
      expect(aliases).toHaveLength(14);
      for (const [currentId, oldId] of aliases) {
        const heading = doc.locator(`[id="${currentId}"]`);
        await expect(heading.locator(`span[id="${oldId}"]`)).toHaveCount(1);
        await page.evaluate(id => { location.hash = id; }, oldId);
        await expect.poll(() => heading.evaluate(el => Math.abs(el.getBoundingClientRect().top) < 160)).toBe(true);
      }
      expect(await doc.evaluate(el => {
        const ids = Array.from(el.querySelectorAll("[id]"), item => item.id);
        return new Set(ids).size === ids.length;
      })).toBe(true);
      await page.evaluate(() => document.fonts.ready);
      await doc.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-01-top-${width}-${theme}.png` });
      await shapes.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-01-shapes-${width}-${theme}.png` });
      await image.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-01-figure-${width}-${theme}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator("html").evaluate(el => el.classList.contains("dark"))).toBe(theme === "dark");
      expect(errors).toEqual([]);
    });
  }
}

test("chapter 03 keeps its landing route and orders the two articles", () => {
  const chapter = parts.find(part => part.id === "build")!.pages.find(page => page.chapter === 3)!;
  expect(chapter.href).toBe("/build/chapter-03.html");
  expect(chapter.children.map(article => article.href)).toEqual([
    "/build/chapter-03/overview.html",
    "/build/chapter-03/harness-practice.html",
  ]);
  expect(resolveBookLink(`${chapter.sourceDirectory}/`, "README.md")).toBe(chapter.href);
  for (const article of chapter.children) {
    expect(path.basename(article.source, ".md")).toBe(article.title);
    expect(resolveBookLink(article.source, "README.md")).toBe(article.href);
  }
  const source = readSource(chapter.children[1].source);
  expect(source.match(/^## /gm)).toHaveLength(7);
  expect(source.match(/^### /gm)).toHaveLength(14);
  expect(source.match(/^```jsonc/gm)).toHaveLength(1);
  expect(source).not.toMatch(/ata\.atatech\.org|OSSAccessKeyId|Signature=|\]\(\s*\)/);
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`chapter 03 articles at ${width}px in ${theme} theme`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      await page.goto("build/chapter-03.html");
      const links = page.locator(".case-index a");
      await expect(links).toHaveCount(2);
      for (const [index, slug] of ["overview", "harness-practice"].entries()) {
        await expect(links.nth(index)).toHaveAttribute("href", new RegExp(`/build/chapter-03/${slug}\\.html$`));
        await expect(links.nth(index).locator("span")).toHaveText(String(index + 1).padStart(2, "0"));
      }
      await page.screenshot({ path: `test-results/chapter-03-index-${width}-${theme}.png` });
      await page.locator(".pager-link.next").click();
      await expect(page.locator(".vp-doc h1")).toContainText("01 Harness");
      await expect(page.locator(".vp-doc img")).toHaveCount(3);
      await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /chapter-03\/harness-practice\.html$/);
      await page.locator(".pager-link.next").click();
      const doc = page.locator(".vp-doc");
      await expect(doc.locator("h1")).toContainText("02 缰绳握在人手里");
      await expect(doc.locator("h2")).toHaveCount(7);
      await expect(doc.locator("h3")).toHaveCount(14);
      await expect(doc.locator("pre")).toHaveCount(1);
      await expect(doc).toContainText("{{SECRET_DB_1}}");
      await expect(doc.locator("code").filter({ hasText: "{{SECRET_DB_1}}" })).toHaveCount(2);
      await expect(doc).not.toContainText("**");
      const images = doc.locator("img");
      await expect(images).toHaveCount(15);
      for (const [index, image] of (await images.all()).entries()) {
        const number = String(index + 1).padStart(2, "0");
        await expect(image).toHaveAttribute("src", new RegExp(`/${number}(?:\\.[\\w-]+)?\\.png$`));
        const response = await page.request.get(await image.getAttribute("src") as string);
        expect(response.ok()).toBe(true);
        expect((await response.body()).equals(readFileSync(path.join(root, `assets/imgs/chapter-03/harness-practice/${number}.png`)))).toBe(true);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 1800)).toBe(true);
      }
      await doc.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-03-practice-top-${width}-${theme}.png` });
      await images.nth(6).scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-03-practice-code-mode-${width}-${theme}.png` });
      await doc.locator("pre").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/chapter-03-practice-code-${width}-${theme}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator("html").evaluate(el => el.classList.contains("dark"))).toBe(theme === "dark");
      const article = pages.find(item => item.route === "build/chapter-03/harness-practice")!;
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
        "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + article.source.split("/").map(encodeURIComponent).join("/"),
      );
      await expect(page.locator(".pager-link.prev")).toHaveAttribute("href", /chapter-03\/overview\.html$/);
      await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /build\/chapter-04\.html$/);
      expect(errors).toEqual([]);
    });
  }
}

test("old chapter 03 section links open the relocated overview", async ({ page }) => {
  for (const hash of ["_3-1-agent-model-harness", "_3-7-本章小结"]) {
    await page.goto(`build/chapter-03.html#${encodeURIComponent(hash)}`);
    await expect(page).toHaveURL(/build\/chapter-03\/overview\.html#/);
    await expect(page.locator(".vp-doc h1")).toContainText("01 Harness");
    await expect(page.locator(`[id="${hash}"]`)).toHaveCount(1);
  }
});

test("old chapter 03 redirects preserve back and forward navigation", async ({ page }) => {
  await page.goto("");
  const home = page.url();
  const hash = "_3-1-agent-model-harness";
  await page.goto(`build/chapter-03.html#${hash}`);
  await expect(page).toHaveURL(/build\/chapter-03\/overview\.html#/);
  await expect(page.locator(`[id="${hash}"]`)).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveURL(home);
  await page.goForward();
  await expect(page).toHaveURL(/build\/chapter-03\/overview\.html#/);
  await expect(page.locator(`[id="${hash}"]`)).toHaveCount(1);
});

const managedAgentTitle = "智能体：自持 Agent 快速接入外部协作，Agent 的纳管实践";
const managedAgentImageHashes = [
  "8b5c898ae34dbb57199779c266cf36fc441280325ef0c5862098816b3f58edce",
  "e10217cbead8695a02884ece986311be7cfedb6d5f95c2d2dc8da072c00880c4",
  "dfd898615c3dc526956a198426cd6bd6560234a07ae2d7c7ee61a64f11d4d86d",
  "120b62691eeded65331c53144e253dcf187662875cbaae65ed5409c9278e63a5",
  "73535a75fcf6b275eaf624c85c7064206d4a4d757f3d641ad1e6d79b55e990ae",
  "7e035e99981dc2307832f087f6f45400ed3e1552c07da7d93f0b7f7e76599caf",
  "ad11e02c47fa2285e8e8599ba37166e4cc1795e6bc9b1347d33b173233d162ca",
  "2f606a85ecbb8bdd0161c534df2497ab2397c6c5b7ee2c0c87d6b01787f1daa5",
  "ecc1b9cc200dd87acb5994ebc44eecd76677c376008ef931e9634c6b0a5a62b1",
  "bc78af0cb82b2edd47d6790d4352d1886d930516437f472488e0feb3608bbab5",
  "01f56396f1ba49e068edea3213efecca514d34b511627bad8b73f29aaaa7cf44",
  "79a1017f6f67fc9fa919344b84218e7eea9a87b395db8feaaabb06cc37ed3bfd",
  "8a4dfabc34a73bde41cb01f1229e25d40d4bdd2d34d39b07cbaaee71f7acce3e",
  "9446d33e0388fb89ae94f1bbf472f500cca091686e2643f8c55ec231067b97aa",
  "ad160a873b2a97217059bed2827b7327c6b7ec3a23d6af5a93ac52f8172b2888",
  "3a3299165a7fbc2d521c985df246a17f8ab13a999534eddc376531875a94ccad",
  "7f2679943c6d09ed05a80441c9882dd4ec5b8b79d12ad346b2d0828366682d4c",
  "e2d608bef53c8c4310bc657504a8128864319d6b657b1c73be0fcdf5d10f6b7f",
  "5c1dba1d1b616fa6f70b81143b35f9a0161895350bf7d0e1fb772c100c0e8da7",
  "36ad6c4a669f53c615f7210da476ec536f2237c404f66580b73fdcdc62632059",
  "dedfa65cc3413e4414274cbaec8b17ab2dbac4966896459315e91d3299b3e649",
  "91820d0a3e5cd83eaf547a515c4279288d9e1deb343357c55498c93360ac047f",
];

const managedAgentChapter = () => parts.find(part => part.id === "cases")!.pages.find(page => page.chapter === 25)!;

test("chapter 25 preserves the managed Agent source and original images", () => {
  const chapter = managedAgentChapter();
  expect(chapter.children).toHaveLength(12);
  const index = chapter.children.findIndex(article => article.title === managedAgentTitle);
  expect(index).toBe(5);
  expect(chapter.children[index - 1].href).toBe("/cases/chapter-25/customer-support.html");
  expect(chapter.children[index + 1].href).toBe("/cases/chapter-25/agent-memory.html");
  const article = chapter.children[index];
  expect(article.href).toBe("/cases/chapter-25/agentmate-managed.html");
  expect(path.basename(article.source, ".md")).toBe(managedAgentTitle);
  const source = readSource(article.source);
  expect(source.startsWith(`# ${managedAgentTitle}\n`)).toBe(true);
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  expect(sha256(body)).toBe("568eb868849fe7eaa252eb41831b573aad81aaf09564b01ce1cc91633b847812");
  expect(body).not.toMatch(/OSSAccessKeyId|Signature=|Expires=/);
  const images = Array.from(body.matchAll(/!\[原文配图 (\d+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(22);
  images.forEach((match, imageIndex) => {
    expect(Number(match[1])).toBe(imageIndex + 1);
    expect(sha256(readFileSync(path.resolve(root, path.dirname(article.source), match[2])))).toBe(managedAgentImageHashes[imageIndex]);
  });
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`managed Agent practice at ${width}px in ${theme} theme`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      const chapter = managedAgentChapter();
      const article = chapter.children[5];
      await page.goto(chapter.href.slice(1));
      const links = page.locator(".case-index a");
      await expect(links).toHaveCount(12);
      for (const [index, entry] of chapter.children.entries()) {
        await expect(links.nth(index)).toHaveAttribute("href", new RegExp(`${entry.href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
        await expect(links.nth(index).locator("span")).toHaveText(String(index + 1).padStart(2, "0"));
      }
      await links.nth(5).click();
      const content = page.locator(".vp-doc");
      await expect(content.locator("h1")).toHaveText(managedAgentTitle);
      await expect(content.locator("h2")).toHaveCount(6);
      await expect(content.locator("h3")).toHaveCount(14);
      await expect(content.locator("h4")).toHaveCount(3);
      await expect(content.locator("li")).toHaveCount(31);
      await expect(content.locator("code")).toHaveText("loongsuite-pilot worker list");
      await expect(content.locator("img")).toHaveCount(22);
      const text = await content.evaluate(el => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelector("h1")?.remove();
        clone.querySelectorAll(".header-anchor").forEach(node => node.remove());
        return (clone.textContent || "").replace(/\s+/gu, "");
      });
      expect(text.length).toBe(7336);
      expect(sha256(text)).toBe("7b48c06509c76768ebc94243222ff949d0d7988934a269e0d05c878d0f4b8e6c");
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/cases\/chapter-25\/customer-support\.html$/);
      await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/cases\/chapter-25\/agent-memory\.html$/);
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
        "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + article.source.split("/").map(encodeURIComponent).join("/"),
      );
      for (const [index, image] of (await content.locator("img").all()).entries()) {
        await expect(image).toHaveAttribute("alt", `原文配图 ${index + 1}`);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        const response = await page.request.get((await image.getAttribute("src"))!);
        expect(response.status()).toBe(200);
        expect(sha256(await response.body())).toBe(managedAgentImageHashes[index]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if ([0, 17, 21].includes(index)) {
          await page.screenshot({ path: `test-results/managed-agent-image-${index + 1}-${width}-${theme}.png` });
        }
      }
      await content.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/managed-agent-top-${width}-${theme}.png` });
      expect(errors).toEqual([]);
    });
  }
}

const agentMemoryTitle = "智能体：给数字员工装上长期记忆，Agent Memory 系统的落地实践";
const agentMemoryImageHashes = [
  "b023e62eb748e9156046dad206357201d800bda0b05cd5e337a03bb718bc3f45",
  "0b55a03482b0846b0b9694fc6d2c312ba2cacb9d18043750b22bf5a5b9f26ae8",
  "f571c021e595e11a29e10c9f73b011ed8c953638575f712af9939ca094d92742",
  "7a5580542462db325ec0964e44ecea21fea4ab862f899e23361a862d73febbdc",
];

test("chapter 25 preserves the public Agent Memory contribution", () => {
  const chapter = managedAgentChapter();
  expect(chapter.children).toHaveLength(12);
  const article = chapter.children[6];
  expect(article.title).toBe(agentMemoryTitle);
  expect(article.href).toBe("/cases/chapter-25/agent-memory.html");
  expect(path.basename(article.source, ".md")).toBe(agentMemoryTitle);
  expect(sha256(readSource(article.source))).toBe("ae77bc21d26329fca1149662a7635c189835ff85271582590e3365a9f7fca02c");
  const images = Array.from(readSource(article.source).matchAll(/!\[([^\]]+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(4);
  images.forEach((match, index) => {
    expect(match[2]).toBe(`../../assets/imgs/chapter-25/agent-memory-${String(index + 1).padStart(2, "0")}.png`);
    expect(sha256(readFileSync(path.resolve(root, path.dirname(article.source), match[2])))).toBe(agentMemoryImageHashes[index]);
  });
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`Agent Memory practice at ${width}px in ${theme} theme`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(value => localStorage.setItem("vitepress-theme-appearance", value), theme);
      await page.goto("cases/chapter-25/");
      const links = page.locator(".case-index a");
      await expect(links).toHaveCount(12);
      await expect(links.nth(6)).toContainText(agentMemoryTitle);
      await links.nth(6).click();
      const content = page.locator(".vp-doc");
      await expect(content.locator("h1")).toHaveText(agentMemoryTitle);
      await expect(content.locator("h2")).toHaveCount(12);
      await expect(content.locator("h3")).toHaveCount(11);
      await expect(content.locator("li")).toHaveCount(14);
      await expect(content.locator("table")).toHaveCount(1);
      await expect(content.locator("table tr")).toHaveCount(4);
      await expect(content.locator("table td, table th")).toHaveCount(12);
      await expect(content.locator("pre")).toHaveCount(2);
      await expect(content.locator("img")).toHaveCount(4);
      const text = await content.evaluate(el => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelector("h1")?.remove();
        clone.querySelectorAll(".header-anchor,.lang,.copy").forEach(node => node.remove());
        return (clone.textContent || "").replace(/\s+/gu, "");
      });
      expect(text.length).toBe(6714);
      await expect(content).not.toContainText("作者：马格");
      expect(sha256(text)).toBe("7962f9a35409e3356cdab7341ffb17dfbe9c59de2e61137abb25ba293de4ff34");
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/cases\/chapter-25\/agentmate-managed\.html$/);
      await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/cases\/chapter-25\/agentic-soc-organization\.html$/);
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
        "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + managedAgentChapter().children[6].source.split("/").map(encodeURIComponent).join("/"),
      );
      for (const [index, image] of (await content.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        const response = await page.request.get((await image.getAttribute("src"))!);
        expect(response.status()).toBe(200);
        expect(sha256(await response.body())).toBe(agentMemoryImageHashes[index]);
      }
      for (const [label, locator] of [["top", content.locator("h1")], ["diagram", content.locator("img").first()], ["table", content.locator("table")], ["code", content.locator("pre").first()]] as const) {
        await locator.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `test-results/agent-memory-${label}-${width}-${theme}.png` });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      expect(errors).toEqual([]);
    });
  }
}

const superAgentImageHashes = [
  "0d5d404bd59de7d8a728e69b368c70b8cafe25ab84c29e76c1a9d044f73d6fda",
  "0e17aa5035e3f14bec0e628c80c66a2fa9a64ff90f2e3b65e644d621c7b3121c",
  "7222d9455c2f323447ee5682bf6f00abba65f8cc8f5d2054ebba97a93a43c6c8",
  "280e7f5e903e52c9b8c09273c0c307b3a5cd15bdb4da2cf5e5247dc2a4ba4950",
  "32c61aa5aadc5f109d08f0aeedd2d453747e0b49b1cdd385168f72f2cedb53c6",
  "dca2cdfd416c511efe5df04cab605e16b906d99a3045d15cfb932b31ef2299cf",
  "1552fd775a1b1a87d4f1ccce34e1f7926a5741c33a202440caf6346b6de7eb27",
];

test("chapter 10 keeps its landing route and orders the five articles", () => {
  const run = parts.find(part => part.id === "run")!;
  const chapter = run.pages.find(page => page.chapter === 10)!;
  expect(chapter.href).toBe("/run/chapter-10.html");
  expect(chapter.title).toBe("第 10 章 Agent 异步任务与自动化流程");
  expect(chapter.children.map(article => article.title)).toEqual([
    "01 Agent 异步任务与自动化流程综述",
    "02 近期开源的 Durable Harness 对 Always-on 有什么帮助？",
    "03 Durable Agent 详解：如何让 Agent 在云端长期稳定运行",
    "04 AgentScope Durable 详解",
    "05 Super-agent 架构在企业级分布式场景下的实践",
  ]);
  expect(chapter.children.map(article => article.href)).toEqual([
    "/run/chapter-10/overview.html",
    "/run/chapter-10/durable-harness-always-on.html",
    "/run/chapter-10/durable-agent.html",
    "/run/chapter-10/agentscope-durable.html",
    "/run/chapter-10/super-agent.html",
  ]);
  expect(resolveBookLink(`${chapter.sourceDirectory}/`, "README.md")).toBe(chapter.href);
  for (const article of chapter.children) {
    expect(resolveBookLink(article.source, "README.md")).toBe(article.href);
  }
  const article = chapter.children[4];
  for (const child of chapter.children) expect(path.basename(child.source, ".md")).toBe(child.title);
  const source = readSource(article.source);
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  expect(sha256(body)).toBe("049e2846e14094f642db7e2a4a674ffc7068f39409499c7c46667efe402f169f");
  expect(body.match(/^```java$/gm)).toHaveLength(3);
  const images = Array.from(body.matchAll(/!\[原文配图 (\d+)\]\(([^)]+)\)/g));
  expect(images).toHaveLength(7);
  images.forEach((match, index) => {
    expect(Number(match[1])).toBe(index + 1);
    expect(sha256(readFileSync(path.resolve(root, path.dirname(article.source), match[2])))).toBe(superAgentImageHashes[index]);
  });
});

test("Durable Harness article preserves the published source and original figure order", () => {
  const article = pages.find(page => page.href === "/run/chapter-10/durable-harness-always-on.html")!;
  expect(article.title).toBe("02 近期开源的 Durable Harness 对 Always-on 有什么帮助？");
  expect(path.basename(article.source, ".md")).toBe(article.title);
  const source = readSource(article.source);
  const body = source.split("<!-- 原文正文开始 -->")[1].split("<!-- 原文正文结束 -->")[0].trim();
  expect(sha256(body)).toBe("7db3cc923272f20b6a91347ad62c06861c287f82011bf480f193461a420a0d9e");
  expect(body.match(/^## /gm)).toHaveLength(6);
  expect(source).not.toMatch(/^>.*(?:来源|作者|发布于)/m);
  expect(body).toContain("https://java.agentscope.io/v2/zh/intro");
  const figures = Array.from(body.matchAll(/!\[原文配图 (\d+)\]\(([^)]+)\)/g));
  expect(figures).toHaveLength(2);
  const hashes = ["1a50c64d412308984ab6ddac8bb3bd0dfeae3689b1f745f454cdd9552abaaa32", "8311ba60fd81a6dd55c3dafa32dbad63fcc20ffe37ab93a4b4e97614668b0a46"];
  for (const [index, figure] of figures.entries()) {
    expect(Number(figure[1])).toBe(index + 1);
    expect(sha256(readFileSync(path.resolve(root, path.dirname(article.source), figure[2])))).toBe(hashes[index]);
  }
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`chapter 10 articles at ${width}px in ${theme} theme`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("run/chapter-10.html");
      await expect(page.locator(".vp-doc h1")).toContainText("第 10 章");
      const links = page.locator(".case-index a");
      await expect(links).toHaveCount(5);
      for (const [index, slug] of ["overview", "durable-harness-always-on", "durable-agent", "agentscope-durable", "super-agent"].entries()) {
        await expect(links.nth(index)).toHaveAttribute("href", new RegExp(`/run/chapter-10/${slug}\\.html$`));
        await expect(links.nth(index).locator("span")).toHaveText(String(index + 1).padStart(2, "0"));
      }
      await page.screenshot({ path: `test-results/chapter-10-index-${width}-${theme}.png` });
      await page.locator(".VPDocFooter a.next").click();
      const titles = ["01 Agent 异步任务与自动化流程综述", "02 近期开源的 Durable Harness 对 Always-on 有什么帮助？", "03 Durable Agent 详解：如何让 Agent 在云端长期稳定运行", "04 AgentScope Durable 详解", "05 Super-agent 架构在企业级分布式场景下的实践"];
      const slugs = ["overview", "durable-harness-always-on", "durable-agent", "agentscope-durable", "super-agent"];
      for (const [index, title] of titles.entries()) {
        const article = page.locator(".vp-doc");
        await expect(article.locator("h1")).toHaveCount(1);
        await expect(article.locator("h1")).toContainText(title);
        await expect(article.locator("img")).toHaveCount([4, 2, 6, 4, 7][index]);
        for (const image of await article.locator("img").all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        }
        if (index === 1) {
          await expect(article.locator("h2")).toHaveCount(6);
          await expect(article.locator("li")).toHaveCount(11);
          const text = await article.evaluate(element => {
            const clone = element.cloneNode(true) as HTMLElement;
            clone.querySelector("h1")?.remove();
            clone.querySelector("blockquote")?.remove();
            clone.querySelectorAll(".header-anchor").forEach(anchor => anchor.remove());
            return (clone.textContent || "").replace(/\s|\u200b/gu, "");
          });
          expect(text).toHaveLength(4552);
          expect(sha256(text)).toBe("47bb28a6da74e638abe01fac21d18f3738742bfe36f06100a74013119e7fb9b3");
          await expect(article.locator('a[href="https://mp.weixin.qq.com/s/fUWgFg0EWVdk3jQFqhx-HA"]')).toHaveCount(0);
          await expect(article.locator("blockquote")).toHaveCount(0);
          await expect(article.locator('a[href="https://java.agentscope.io/v2/zh/intro"]')).toHaveCount(1);
        }
        if (index === 4) {
          await expect(article.locator("h2")).toHaveCount(4);
          await expect(article.locator("h3")).toHaveCount(6);
          await expect(article.locator("table")).toHaveCount(1);
          await expect(article.locator("table tr")).toHaveCount(4);
          await expect(article.locator("table td, table th")).toHaveCount(8);
          await expect(article.locator("pre")).toHaveCount(3);
          await expect(article.locator('a[href="https://mp.weixin.qq.com/s/IhRrP5xphLfeWHL8QqxGvg"]')).toHaveCount(1);
          const text = await article.evaluate(el => {
            const clone = el.cloneNode(true) as HTMLElement;
            clone.querySelector("h1")?.remove();
            clone.querySelector("blockquote")?.remove();
            clone.querySelectorAll(".header-anchor, .lang, .copy").forEach(node => node.remove());
            return (clone.textContent || "").replace(/\s+/gu, "");
          });
          expect(sha256(text)).toBe("81655da8b811825251d31edf9b61331c3106108867849b77a1ed13f16cba86b1");
          for (const [imageIndex, image] of (await article.locator("img").all()).entries()) {
            await expect(image).toHaveAttribute("alt", `原文配图 ${imageIndex + 1}`);
            const response = await page.request.get((await image.getAttribute("src"))!);
            expect(response.status()).toBe(200);
            expect(sha256(await response.body())).toBe(superAgentImageHashes[imageIndex]);
          }
          await article.locator("table").first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-super-agent-table-${width}-${theme}.png` });
          await article.locator("pre").first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-super-agent-code-${width}-${theme}.png` });
          await article.locator("img").last().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-super-agent-figure-${width}-${theme}.png` });
        }
        if (index === 2 || index === 3) {
          await expect(article.locator("h2")).toHaveCount(index === 2 ? 4 : 5);
          await expect(article.locator("h2 em")).toHaveCount(index === 2 ? 8 : 5);
          await expect(article.locator("h3")).toHaveCount(index === 2 ? 22 : 14);
          await expect(article.locator("table")).toHaveCount(index === 2 ? 7 : 1);
          await expect(article.locator("table tr")).toHaveCount(index === 2 ? 40 : 6);
          await expect(article.locator("table td, table th")).toHaveCount(index === 2 ? 120 : 12);
          await expect(article.locator("pre")).toHaveCount(index === 2 ? 8 : 10);
          await expect(article.locator("li").filter({ hasText: /^\s*$/ })).toHaveCount(0);
          await expect(article).not.toContainText("**");
          await expect(article).not.toContainText("Cloud Native");
          await expect(article.locator(`a[href="https://mp.weixin.qq.com/s/${index === 2 ? 'z8JHkCyOVVKrXpKH-vy6tw' : 'iDpIiF4UNAvUEq1KV1NuLw'}"]`)).toHaveCount(0);
          await expect(article.locator("blockquote").filter({ hasText: /作者|来源/ })).toHaveCount(0);
          await article.locator("table").first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-${slugs[index]}-table-${width}-${theme}.png` });
          await article.locator("pre").first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-${slugs[index]}-code-${width}-${theme}.png` });
          await article.locator("img").first().scrollIntoViewIfNeeded();
          await page.screenshot({ path: `test-results/chapter-10-${slugs[index]}-figure-${width}-${theme}.png` });
        }
        await article.locator("h1").scrollIntoViewIfNeeded();
        await page.screenshot({ path: `test-results/chapter-10-${slugs[index]}-top-${width}-${theme}.png` });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        const next = index < slugs.length - 1 ? `/run/chapter-10/${slugs[index + 1]}.html` : "/run/chapter-11.html";
        await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", new RegExp(`${next.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
        await page.locator(".VPDocFooter a.next").click();
      }
      await expect(page.locator(".vp-doc h1")).toContainText("第 11 章");
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/run\/chapter-10\/super-agent\.html$/);
      expect(errors).toEqual([]);
    });
  }
}

test("old chapter 10 section links open the relocated overview", async ({ page }) => {
  for (const hash of ["_10-6-本章小结", "本章小结"]) {
    await page.goto(`run/chapter-10.html#${encodeURIComponent(hash)}`);
    await expect(page).toHaveURL(/\/run\/chapter-10\/overview\.html#/);
    await expect(page.locator(".vp-doc h1")).toContainText("01 Agent 异步任务");
    await expect(page.locator(`[id="${hash}"]`)).toHaveCount(1);
  }
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`AgenticOps decision models at ${width}px in ${theme} theme`, async ({ page }) => {
      const title = "AgenticOps 决策模型的能力实测";
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("cases/jev/");
      await expect(page.locator(".vp-doc h1")).toHaveText(/决策模型专题：结构化决策的实践/);
      const topicLink = page.locator('.vp-doc a[href$="agenticops-decision-models.html"]');
      await expect(topicLink).toContainText(title);
      await topicLink.click();
      await expect(page).toHaveURL(/cases\/jev\/agenticops-decision-models\.html$/);
      const article = page.locator(".vp-doc");
      await expect(article.locator("h1")).toContainText(title);
      await expect(article.locator("h2")).toHaveCount(6);
      await expect(article.locator("h3")).toHaveCount(17);
      await expect(article.locator("h4")).toHaveCount(26);
      await expect(article.locator("img")).toHaveCount(26);
      for (const [index, image] of (await article.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        const number = String(index + 1).padStart(2, "0");
        const extension = index === 3 ? "gif" : index >= 24 ? "avif" : "png";
        await expect(image).toHaveAttribute("src", new RegExp(`agenticops-decision-${number}\\.[\\w-]+\\.${extension}$`));
      }
      await expect(article.locator("table")).toHaveCount(3);
      await expect(article.locator("table tbody tr")).toHaveCount(17);
      await expect(article.locator("table td, table th")).toHaveCount(80);
      await expect(article.locator("table br")).toHaveCount(6);
      await expect(article.locator(".custom-block.tip")).toHaveCount(11);
      await expect(article.locator(".custom-block-title").first()).toHaveText("Takeaway｜把任务拆细，模型才选得准。");
      await expect(article).not.toContainText("**");
      await expect(article).not.toContainText(":::");
      await expect(article.locator('a[href*="taobao.net"], a[href*="alidocs.dingtalk.com"], img[src*="Signature="]')).toHaveCount(0);
      await expect(article).toContainText("团队EAS模型服务接入指南（含Pilot、r9、27B、StartLux-style C）（内部文档）");
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `test-results/decision-models-top-${width}-${theme}.png` });
      await article.locator("table").nth(1).scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/decision-models-table-${width}-${theme}.png` });
      await article.locator(".custom-block.tip").first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/decision-models-takeaway-${width}-${theme}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(errors).toEqual([]);
    });
  }
}

test("optimization guide precedes chapter 17 with a stable reading route", () => {
  const optimization = parts.find(part => part.id === "optimization")!;
  const entries = readdirSync(path.join(root, optimization.dir), { withFileTypes: true })
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || Buffer.compare(Buffer.from(a.name), Buffer.from(b.name)));
  expect(entries[0].name).toBe("00 调优篇导读");
  expect(entries[0].isDirectory()).toBe(true);
  expect(entries[1].name).toBe("第 17 章　模型调优");
  expect(optimization.pages.map(chapter => chapter.chapter)).toEqual([17, 18, 19, 20, 21, 22, 23, 24]);
  expect(optimization.guide.source).toBe("05-optimization/00 调优篇导读/调优篇导读.md");
  expect(optimization.guide.href).toBe("/optimization/");
  expect(resolveBookLink("05-optimization/00 调优篇导读/", "README.md")).toBe("/optimization/");
});

for (const width of [1440, 390]) {
  test(`optimization guide links to chapter 17 at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("optimization/");
    await expect(page.locator(".vp-doc h1")).toContainText("调优篇导读");
    await expect(page.locator(".vp-doc table tbody tr")).toHaveCount(3);
    await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/optimization\/chapter-17\.html$/);
    await page.locator(".VPDocFooter a.next").click();
    await expect(page.locator(".vp-doc h1")).toContainText("第 17 章");
    await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /\/optimization\/$/);
  });
}

test("build README precedes chapter 03 with a stable guide route", () => {
  const build = parts.find(part => part.id === "build")!;
  const entries = readdirSync(path.join(root, build.dir), { withFileTypes: true })
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || Buffer.compare(Buffer.from(a.name), Buffer.from(b.name)));
  expect(entries[0].name).toBe("README");
  expect(entries[0].isDirectory()).toBe(true);
  expect(entries[1].name).toBe("第 03 章　范式：Harness 的主流构建方式和责任边界");
  expect(build.guide.source).toBe("02-build/README/README.md");
  expect(build.guide.href).toBe("/build/");
  expect(resolveBookLink("02-build/README/", "README.md")).toBe("/build/");
  expect(resolveBookLink(build.guide.source, "README.md")).toBe("/build/");
  expect(resolveBookLink("../第 03 章　范式：Harness 的主流构建方式和责任边界/", build.guide.source)).toBe("/build/chapter-03.html");
});

test("runtime guide and chapters sort before chapter 09 with stable source mappings", () => {
  const run = parts.find(part => part.id === "run")!;
  const entries = readdirSync(path.join(root, run.dir), { withFileTypes: true })
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || Buffer.compare(Buffer.from(a.name), Buffer.from(b.name)));
  expect(entries.filter(entry => entry.isDirectory()).map(entry => entry.name)).toEqual([
    "00 运行篇导读",
    "第 07 章　Agent 运行时与沙箱",
    "第 08 章　Agent 状态存储与语义资产",
    "第 09 章　AI 网关与统一流量治理",
    "第 10 章　Agent 异步任务与自动化流程",
  ]);
  expect(entries[0].name).toBe("00 运行篇导读");
  expect(run.guide.source).toBe("03-run/00 运行篇导读/运行篇导读.md");
  expect(run.guide.sourceDirectory).toBe("03-run/00 运行篇导读");
  expect(resolveBookLink(`${run.guide.sourceDirectory}/`, "README.md")).toBe("/run/");
  expect(run.pages.map(chapter => chapter.chapter)).toEqual([7, 8, 9, 10, 11, 12]);
  const migrated = [run.guide, ...run.pages.filter(chapter => [7, 8].includes(chapter.chapter))];
  expect(migrated.map(page => page.href)).toEqual(["/run/", "/run/chapter-07.html", "/run/chapter-08.html"]);
  for (const chapter of migrated.slice(1)) {
    expect(chapter.sourceDirectory).toBe(path.posix.dirname(chapter.source));
    expect(path.posix.dirname(chapter.sourceDirectory)).toBe("03-run");
    expect(normalizeTitle(path.basename(chapter.source, ".md"))).toBe(chapter.title);
    expect(entries.find(entry => entry.name === path.basename(chapter.sourceDirectory))?.isDirectory()).toBe(true);
    expect(readdirSync(path.join(root, chapter.sourceDirectory))).toEqual([path.basename(chapter.source)]);
  }
  for (const page of migrated) {
    expect(resolveBookLink(page.source, "README.md")).toBe(page.href);
  }
});

for (const width of [1440, 390]) {
  test(`runtime guide and relocated chapters at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("build/");
    await expect(page.locator(".vp-doc h1")).toContainText("构建篇导读");
    await expect(page.locator('.vp-doc a[href$="/build/chapter-03.html"]')).toHaveCount(1);
    await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/build\/chapter-03\.html$/);
    await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
      "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/02-build/README/README.md",
    );
    await page.goto("run/");
    const run = parts.find(part => part.id === "run")!;
    await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
      "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + run.guide.source.split("/").map(encodeURIComponent).join("/"),
    );
    await expect(page.locator(".vp-doc h1")).toContainText("运行篇导读");
    await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/run\/chapter-07\.html$/);
    for (const number of [7, 8]) {
      await page.locator(".VPDocFooter a.next").click();
      await expect(page).toHaveURL(new RegExp(`/run/chapter-0${number}\\.html$`));
      await expect(page.locator(".vp-doc h1")).toContainText(`第 0${number} 章`);
      const source = run.pages.find(chapter => chapter.chapter === number)!.source;
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute(
        "href", "https://github.com/aliyun/ai-agent-handbook/edit/main/" + source.split("/").map(encodeURIComponent).join("/"),
      );
      const images = page.locator(".vp-doc img");
      await expect(images).toHaveCount(number === 7 ? 7 : 5);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      await page.locator(".vp-doc h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/runtime-chapter-0${number}-${width}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /\/run\/chapter-09\.html$/);
    await page.locator(".VPDocFooter a.next").click();
    await expect(page.locator(".vp-doc h1")).toContainText("第 09 章");
    await expect(page.locator(".case-index a")).toHaveCount(3);
    expect(errors).toEqual([]);
  });
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`project homepage at ${width}px in ${theme} theme`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("./");
      const home = page.locator(".hb-landing");
      const hero = home.locator(".hero");
      await expect(hero.getByRole("heading", { name: "AI Agent Handbook", exact: true })).toBeVisible();
      await expect(hero.locator(".intro h2")).toContainText("可靠的 Agent 系统");
      const base = process.env.SITE_BASE || "/ai-agent-handbook/";
      await expect(hero.getByRole("link", { name: "探索难题库" })).toHaveAttribute("href", base + "problems/");
      await expect(hero.getByRole("link", { name: "阅读白皮书" })).toHaveAttribute("href", base + "contents.html");
      const diagram = hero.getByRole("group", { name: "Agent 工程难题分布图" });
      await expect(diagram).toBeVisible();
      const [diagramBox, copyBox] = await Promise.all([diagram.boundingBox(), hero.locator(".intro").boundingBox()]);
      expect(diagramBox!.x + diagramBox!.width).toBeLessThanOrEqual(width);
      if (width >= 960) expect(diagramBox!.x).toBeGreaterThan(copyBox!.x + copyBox!.width);
      else expect(diagramBox!.y).toBeGreaterThan(copyBox!.y + copyBox!.height);
      const siteTitle = page.locator(".VPNavBarTitle .title");
      await expect(siteTitle.getByRole("img", { name: "返回首页" })).toBeVisible();
      await expect(siteTitle).toHaveAttribute("href", process.env.SITE_BASE || "/ai-agent-handbook/");
      await expect(page.getByRole("button", { name: "搜索全书" })).toBeVisible();
      await expect(home.locator("#parts-title")).toHaveText("白皮书篇章");
      await expect(home.getByRole("link", { name: "开始阅读白皮书" })).toHaveAttribute("href", /\/preface\.html$/);
      await expect(home.getByRole("link", { name: "浏览全书目录" })).toHaveAttribute("href", /\/contents\.html$/);
      const github = home.getByRole("link", { name: "在 GitHub 上参与共建" });
      await expect(github).toBeVisible();
      await expect(github).toHaveAttribute("href", "https://github.com/aliyun/ai-agent-handbook");
      await expect(github).toHaveAttribute("target", "_blank");
      await expect(github).toHaveAttribute("rel", /noopener/);
      await expect(page.locator(".hb-host")).toHaveAttribute("data-page", "home");
      if (width < 700) await page.locator(".VPNavBarHamburger").click();
      const nav = page.locator(width < 700 ? ".VPNavScreen" : ".VPNavBar");
      await expect(nav.getByRole("link", { name: "在线工程实验" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "游戏闯关", exact: true })).toBeVisible();
      await expect(page.locator(".VPNavBar").getByRole("link", { name: "GitHub 项目仓库" })).toBeVisible();
      await expect(nav.getByRole("switch")).toBeVisible();
      if (width < 700) {
        await page.locator(".VPNavBarHamburger").click();
        await expect(page.locator(".VPNavScreen")).toHaveCount(0);
      }
      expect(await page.locator("html").evaluate((el) => el.classList.contains("dark"))).toBe(theme === "dark");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `test-results/home-simplified-${width}-${theme}.png`, fullPage: true });
      expect(errors).toEqual([]);
    });
  }
}

test("homepage map lookup, sources and keyboard controls", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("./");
  const lookup = page.getByRole("combobox", { name: "搜索难题" });
  await lookup.focus();
  await lookup.press("ArrowUp");
  const last = page.getByRole("option").last();
  await expect(last).toHaveAttribute("aria-selected", "true");
  const lastId = await last.getAttribute("data-q");
  await lookup.press("Enter");
  await expect(page).toHaveURL(new RegExp(`id=${lastId}`));
  await expect(page.locator(".details h2")).toBeFocused();
  await page.locator(".hb-nav").getByRole("link", { name: "首页", exact: true }).click();
  await expect(page).not.toHaveURL(/page=map/);
  await lookup.focus();
  await lookup.press("Escape");
  await expect(lookup).toBeFocused();
  await expect(lookup).toHaveAttribute("aria-expanded", "false");
  await lookup.fill("退款超时能重试吗");
  await expect(page.getByRole("option").first()).toHaveAttribute("data-q", "Q01");
  await lookup.press("Enter");
  await expect(page).toHaveURL(/page=map&id=Q01/);
  const detail = page.locator(".details");
  await expect(detail.getByRole("link", { name: "回归测试" })).toHaveAttribute("href", /q01-refund-timeout\.html#r01$/);
  await expect(detail.getByRole("link", { name: "检查清单" })).toHaveAttribute("href", /q01-refund-timeout\.html#c01$/);
  const answer = page.waitForEvent("popup");
  await detail.getByRole("link", { name: "完整解答" }).click();
  const answerPage = await answer;
  await expect(answerPage).toHaveURL(/\/problems\/q01-refund-timeout\.html$/);
  await answerPage.close();
  await expect(detail.getByRole("link", { name: "动手实验" })).toHaveAttribute("href", /\/challenges\/01-refund-timeout\/$/);
  const rules = page.getByRole("button", { name: "选题规则与数据来源" });
  await rules.click();
  const sheet = page.getByRole("dialog", { name: "选题规则与数据来源" });
  const sources = sheet.getByRole("button", { name: /来源目录/ });
  await sources.click();
  await expect(sources).toBeFocused();
  await expect(sheet.locator(".record").first()).toBeVisible();
  await sheet.getByRole("searchbox", { name: "搜索来源" }).fill("Q01");
  await expect(sheet.locator(".record [data-q='Q01']").first()).toBeVisible();
  await expect(sheet.locator(".record:not(:has([data-q='Q01']))")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(rules).toBeFocused();
  const expand = page.getByRole("button", { name: "全屏", exact: true });
  await expand.click();
  const full = page.getByRole("dialog", { name: "Agent 工程难题分布图" });
  await expect(full.getByRole("button", { name: "退出全屏" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("/");
  await page.keyboard.press("Control+k");
  expect(await full.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await expect(page.locator("#localsearch-input")).toHaveCount(0);
  await full.getByRole("button", { name: "放大", exact: true }).click();
  await expect(full.locator(".viewport")).toHaveClass(/can-pan/);
  await page.keyboard.press("Escape");
  await expect(full).toBeHidden();
  await expect(expand).toBeFocused();
  await expect(page.locator("#localsearch-input")).toHaveCount(0);
  await page.locator(".chart [data-node='g0']").press("Enter");
  await expect(page.locator("#panel .list-title")).toBeFocused();
  await expect(page.locator(".chart .beacon.lit").first()).toBeVisible();
  await page.locator("#atlas-search").fill("zzznomatchingproblemzzz");
  await expect(page.getByText("没有找到匹配的难题")).toBeVisible();
  await expect(page.locator(".chart .pin.lit")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/page=map&id=Q01/);
  await expect(detail).toBeVisible();
  await page.goForward();
  await expect(page.locator("#atlas-search")).toHaveValue("zzznomatchingproblemzzz");
  expect(errors).toEqual([]);
});

test("homepage compact map keeps its pins and fullscreen controls usable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("./");
  await page.getByRole("button", { name: "展开图谱", exact: true }).click();
  await expect(page).toHaveURL(/page=map$/);
  await page.getByRole("button", { name: "全屏", exact: true }).click();
  const full = page.getByRole("dialog", { name: "Agent 工程难题分布图" });
  await expect(full.getByRole("button", { name: "退出全屏" })).toBeVisible();
  await full.locator("[data-node='Q20']").click();
  await expect(full).toBeHidden();
  await expect(page).toHaveURL(/id=Q20$/);
  await expect(page.locator(".details h2")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("homepage remains navigable when JavaScript is disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const url = new URL("en/?page=map&id=Q01", baseURL);
    await page.goto(url.href);
    await expect(page.locator("[data-map-poster]")).toBeVisible();
    await expect(page.locator("[data-map-poster]").getByRole("link", { name: "Browse problems" })).toHaveAttribute("href", new URL("en/problems/", baseURL).pathname);
    await expect(page.getByRole("combobox", { name: "Search problems" })).toHaveCount(0);
    await page.locator(".examples a[data-q='Q01']").click();
    await expect(page).toHaveURL(/\/en\/problems\/q01-refund-timeout\.html$/);
  } finally { await context.close(); }
});

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`Jev decision-model evals at ${width}px in ${theme} theme`, async ({ page }) => {
      const title = "决策模型实践：自动化评测";
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("cases/jev/");
      const topicLink = page.locator('.vp-doc a[href$="decision-model-evals.html"]');
      await expect(topicLink).toContainText(title);
      await topicLink.click();
      await expect(page).toHaveURL(/cases\/jev\/decision-model-evals\.html$/);
      await expect(page.locator(".vp-doc h1")).toContainText(title);
      await expect(page.locator(".vp-doc")).not.toContainText("作者：陈梓康");
      await expect(page.locator(".vp-doc")).not.toContainText("原文标题：");
      await expect(page.locator(".vp-doc")).not.toContainText("**");
      for (const label of ["决策模型（Decision Models）", "置信度估计（confidence estimate）", "第二步（一维刻度校准）："]) {
        await expect(page.locator(".vp-doc").getByText(label, { exact: true })).toHaveJSProperty("tagName", "STRONG");
      }
      await expect(page.locator(".vp-doc h2").last()).toHaveText(/04 写在最后/);
      await expect(page.locator(".vp-doc mjx-container")).toHaveCount(278);
      const blockFormulas = page.locator(".vp-doc mjx-container[display='true']");
      await expect(blockFormulas).toHaveCount(18);
      await expect(blockFormulas.first()).toHaveAttribute("tabindex", "0");
      await expect(blockFormulas.first()).toHaveCSS("display", "block");
      await expect(blockFormulas.first().locator("mjx-assistive-mml math")).toHaveCount(1);
      await expect(page.locator(".vp-doc [data-mml-node='merror']")).toHaveCount(0);
      await expect(page.locator(".vp-doc img")).toHaveCount(6);
      for (const image of await page.locator(".vp-doc img").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      await expect(page.locator(".vp-doc table tbody tr")).toHaveCount(3);
      const bayesHeading = page.locator(".vp-doc h3").filter({ hasText: "从贝叶斯先验与误判代价理解" });
      await bayesHeading.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/jev-judge-${width}-${theme}.png` });
      expect(errors).toEqual([]);
    });
  }
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`HiRoute coding practice article at ${width}px in ${theme} theme`, async ({ page }) => {
      const title = "把主力模型用在刀刃上：一个月 300 亿 Token、31 万行 Rust 背后的 AI Coding 实践";
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("run/chapter-09.html");
      const links = page.locator(".case-index a");
      await expect(links).toHaveCount(3);
      await expect(links.nth(0)).toHaveAttribute("href", /chapter-09\/overview\.html$/);
      await expect(links.nth(1)).toHaveAttribute("href", /chapter-09\/intelligent-routing\.html$/);
      await expect(links.nth(2).locator("span")).toHaveText("03");
      await expect(links.nth(2)).toContainText(title);
      await expect(links.nth(2)).toHaveAttribute("href", /chapter-09\/hiroute-coding-practice\.html$/);
      await links.nth(2).click();
      const doc = page.locator(".vp-doc");
      await expect(doc.locator("h1")).toHaveCount(1);
      await expect(doc.locator("h1")).toContainText(title);
      await expect(doc.locator("h2")).toHaveCount(6);
      await expect(doc.locator("h3")).toHaveCount(2);
      await expect(doc.locator("table")).toHaveCount(1);
      await expect(doc.locator("table tr")).toHaveCount(4);
      await expect(doc.locator("table th, table td")).toHaveCount(16);
      await expect(doc.locator("pre")).toHaveCount(1);
      await expect(doc.locator("pre")).toContainText("hiroute sessions list --view switches");
      await expect(doc.locator("pre")).toContainText("hiroute value show");
      await expect(doc).not.toContainText("**");
      await expect(doc.locator("img")).toHaveCount(7);
      for (const [index, image] of (await doc.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        await expect(image).toHaveAttribute("src", new RegExp(`image-${String(index + 14).padStart(3, "0")}.*\\.(png|jpg)$`));
        await expect(image).not.toHaveAttribute("src", /Expires=|Signature=/);
      }
      await doc.locator("img").first().click();
      await expect(page.getByRole("dialog", { name: "图片预览" })).toBeVisible();
      await page.keyboard.press("Escape");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width < 700) {
        expect(await doc.locator(".hiroute-practice-table").evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      }
      await doc.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/hiroute-practice-top-${width}-${theme}.png` });
      await doc.locator("table").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/hiroute-practice-table-${width}-${theme}.png` });
      expect(errors).toEqual([]);
    });
  }
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`HiRoute local d3 article at ${width}px in ${theme} theme`, async ({ page }) => {
      const title = "日常留在本地，难了再上云：本地 Qwen3.8-27B + d3 决策模型 + 云端 Qwen4-Max";
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("cases/jev/");
      const link = page.locator('.case-index a[href$="hiroute-local-d3.html"]');
      await expect(link).toContainText(title);
      await expect(link.locator("span")).toHaveText("05");
      await link.click();
      await expect(page).toHaveURL(/cases\/jev\/hiroute-local-d3\.html$/);
      const doc = page.locator(".vp-doc");
      await expect(doc.locator("h1")).toHaveCount(1);
      await expect(doc.locator("h1")).toContainText(title);
      await expect(doc).toContainText("周瑾瑜（zhoujinyu）");
      await expect(doc.locator("h2")).toHaveCount(9);
      await expect(doc.locator("h3")).toHaveCount(5);
      await expect(doc.locator("table")).toHaveCount(3);
      await expect(doc.locator("table tr")).toHaveCount(14);
      await expect(doc.locator("table th, table td")).toHaveCount(57);
      await expect(doc.locator("blockquote")).toHaveCount(3);
      await expect(doc.locator("pre")).toHaveCount(1);
      await expect(doc.locator("pre code")).toHaveText("vllm serve /path/to/d3 --max-model-len 32768 --tensor-parallel-size 2 --host 0.0.0.0 --port 8900\nhiroute decision connections test --service local-d3-full@5 --output json\n");
      await expect(doc.locator('a[href="https://hiroute.ai/media/hiroute-vllm-sr-d3-en.mp4"]')).toHaveText("观看演示视频");
      await expect(doc.locator("img")).toHaveCount(11);
      for (const [index, image] of (await doc.locator("img").all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        await expect(image).toHaveAttribute("src", new RegExp(`hiroute-d3-${String(index + 1).padStart(2, "0")}\\.[\\w-]+\\.png$`));
        await expect(image).not.toHaveAttribute("src", /Expires=|Signature=/);
      }
      await expect(page.locator(".VPDocFooter a.prev")).toHaveAttribute("href", /cases\/jev\/hiroute\.html$/);
      await expect(page.locator(".VPDocFooter a.next")).toHaveAttribute("href", /cases\/jev\/decision-model-evals\.html$/);
      await expect(page.getByRole("link", { name: "在 GitHub 上完善本页" })).toHaveAttribute("href", new RegExp(encodeURIComponent(title + ".md") + "$"));
      await doc.locator("h1").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/hiroute-local-d3-top-${width}-${theme}.png` });
      await doc.locator("table").first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/hiroute-local-d3-table-${width}-${theme}.png` });
      await doc.locator("img").last().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/hiroute-local-d3-figure-${width}-${theme}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator("html").evaluate(el => el.classList.contains("dark"))).toBe(theme === "dark");
      expect(errors).toEqual([]);
    });
  }
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`AgentLoop flywheel series at ${width}px in ${theme} theme`, async ({ page }) => {
      const series = [
        { slug: "agentloop-overview", title: "AgentLoop 数据飞轮实践（一）：总览，让 Agent 持续调优的闭环", h2: 4, h3: 2, rows: 6, cells: 18, images: 4, first: 20 },
        { slug: "agentloop-ingestion", title: "AgentLoop 数据飞轮实践（二）：数据接入，四种方式把 Agent 连进 AgentLoop", h2: 5, h3: 8, rows: 6, cells: 12, images: 11, first: 24 },
        { slug: "agentloop-evaluation", title: "AgentLoop 数据飞轮实践（三）：评估，从黄金指标到 Rubric", h2: 6, h3: 4, rows: 6, cells: 12, images: 17, first: 35 },
        { slug: "agentloop-experiment", title: "AgentLoop 数据飞轮实践（四）：实验，回测、离线实验平台与题目级 Rubric", h2: 6, h3: 2, rows: 8, cells: 16, images: 11, first: 52 },
        { slug: "agentloop-experience", title: "AgentLoop 数据飞轮实践（五）：经验自进化，自动挖掘经验资产，消融实验验证真实收益", h2: 6, h3: 2, rows: 5, cells: 10, images: 10, first: 63 },
      ];
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      for (const [index, article] of series.entries()) {
        await page.goto("optimization/chapter-18.html");
        const links = page.locator(".case-index a");
        await expect(links).toHaveCount(7);
        const link = links.nth(index + 2);
        await expect(link.locator("span")).toHaveText(String(index + 3).padStart(2, "0"));
        await expect(link).toContainText(article.title);
        await expect(link).toHaveAttribute("href", new RegExp(`chapter-18/${article.slug}\\.html$`));
        await link.click();
        const doc = page.locator(".vp-doc");
        await expect(doc.locator("h1")).toHaveCount(1);
        await expect(doc.locator("h1")).toContainText(article.title);
        await expect(doc.locator("h2")).toHaveCount(article.h2);
        await expect(doc.locator("h3")).toHaveCount(article.h3);
        await expect(doc.locator("table")).toHaveCount(1);
        await expect(doc.locator("table tr")).toHaveCount(article.rows);
        await expect(doc.locator("table th, table td")).toHaveCount(article.cells);
        await expect(doc).not.toContainText("**");
        const header = doc.locator("blockquote").first();
        await expect(header).toContainText(`第 ${index + 1} 篇 / 共 5 篇`);
        await expect(header.locator("br")).toHaveCount(1);
        const siblings = header.locator("a");
        await expect(siblings).toHaveCount(index === 0 ? 1 : 2);
        for (const sibling of await siblings.all()) {
          await expect(sibling).toHaveAttribute("href", /chapter-18\/agentloop-[a-z]+\.html$/);
        }
        if (index < 4) {
          await expect(doc.locator(`a[href$="${series[index + 1].slug}.html"]`)).toHaveCount(2);
        } else {
          await expect(doc.locator('ol[start="3"]')).toHaveCount(1);
          await expect(doc.locator("code")).toContainText("alibabacloud-agentloop-experience");
        }
        await expect(doc.locator("img")).toHaveCount(article.images);
        for (const [order, image] of (await doc.locator("img").all()).entries()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
          // Byte-identical originals share one hashed Vite asset (048 = chapter 22 image-002, 072 = 022).
          const number = String(order + article.first).padStart(3, "0");
          const accepted = { "048": "(?:048|002)", "072": "(?:072|022)" }[number] || number;
          await expect(image).toHaveAttribute("src", new RegExp(`image-${accepted}\\.[\\w-]+\\.png$`));
          await expect(image).not.toHaveAttribute("src", /Expires=|Signature=/);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await doc.locator("h1").scrollIntoViewIfNeeded();
        await page.screenshot({ path: `test-results/agentloop-${article.slug}-${width}-${theme}.png` });
      }
      expect(errors).toEqual([]);
    });
  }
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"] as const) {
    test(`Personal Agent SuperAgent article at ${width}px in ${theme} theme`, async ({ page }) => {
      const title = "关于DeepSeek的SuperAgent，以及我们的实践";
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("cases/personal-agent/");
      const topicLink = page.locator('.vp-doc a[href$="deepseek-superagent.html"]');
      await expect(topicLink).toContainText(title);
      await topicLink.click();
      await expect(page).toHaveURL(/cases\/personal-agent\/deepseek-superagent\.html$/);
      const doc = page.locator(".vp-doc");
      await expect(doc.locator("h1")).toHaveCount(1);
      await expect(doc.locator("h1")).toContainText(title);
      await expect(doc.locator("h2")).toHaveCount(6);
      await expect(doc.locator("h2").last()).toContainText("写在最后：两个趋势");
      await expect(doc).toContainText("2026.11.02");
      await expect(doc).not.toContainText("**");
      await expect(doc.locator("table")).toHaveCount(3);
      await expect(doc.locator("table tbody tr")).toHaveCount(11);
      await expect(doc.locator(".superagent-table")).toHaveCount(3);
      if (width < 700) {
        expect(await doc.locator(".superagent-table").first().evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      }
      await expect(doc.locator("img")).toHaveCount(35);
      await expect(doc.locator("img").first()).toHaveAttribute("src", /superagent-01.*\.svg$/);
      for (const image of await doc.locator("img").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        await expect(image).not.toHaveAttribute("src", /Expires=|Signature=/);
      }
      const lastImage = doc.locator("img").last();
      await lastImage.click();
      await expect(page.getByRole("dialog", { name: "图片预览" })).toBeVisible();
      await page.keyboard.press("Escape");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await doc.locator("table").first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/personal-superagent-${width}-${theme}.png` });
      expect(errors).toEqual([]);
    });
  }
}

test("home, contents, stable deep links and source edit link", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: /AI Agent Handbook/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "浏览全书目录" }).click();
  await expect(page.locator(".contents-part")).toHaveCount(7);
  await page
    .locator(".contents-part")
    .filter({ hasText: "构建篇" })
    .getByRole("link", { name: /第 03 章/ })
    .click();
  await page.reload();
  await expect(page.locator(".vp-doc h1")).toContainText("Harness");
  await expect(page.locator(".case-index a")).toHaveCount(2);
  await page.locator(".pager-link.next").click();
  await expect(page).toHaveURL(/build\/chapter-03\/overview\.html$/);
  await expect(
    page.getByRole("link", { name: "在 GitHub 上完善本页" }),
  ).toHaveAttribute("href", /\/edit\/main\/02-build\//);
  await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /build\/chapter-03\/harness-practice\.html$/);
  await page.locator(".pager-link.next").click();
  await expect(page.locator(".vp-doc h1")).toContainText("缰绳握在人手里");
  await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /build\/chapter-04\.html$/);
  expect(errors).toEqual([]);
});

for (const width of [1440, 390]) {
  for (const [href, oldId, currentId] of [
    ["run/chapter-08.html", "本章小结", "_8-8-本章小结"],
    ["optimization/chapter-20.html", "选来源与字段", "_20-3-1-选来源与字段"],
    ["optimization/chapter-24.html", "四个边缘优化方向", "_24-1-1-四个边缘优化方向"],
  ]) {
    test(`legacy section link at ${width}px: ${href}#${oldId}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(`${href}#${encodeURIComponent(oldId)}`);
      const heading = page.locator(`.vp-doc [id="${currentId}"]`);
      await expect(heading.locator(`:scope > span[id="${oldId}"]`)).toHaveCount(1);
      await expect.poll(async () => {
        const rect = await heading.boundingBox();
        return !!rect && rect.y >= 0 && rect.y < 1000;
      }).toBe(true);
    });
  }
}

for (const query of ["状态恢复", "Harness", "黄金数据集"]) {
  test(`local search: ${query}`, async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".hb-host")).toHaveAttribute("data-page", "home");
    await page.getByRole("button", { name: "搜索全书" }).click();
    await page.locator("#localsearch-input").fill(query);
    const result = page.locator(".VPLocalSearchBox .result").first();
    // A cold VitePress preview builds the Brotli response for the full search index on demand.
    await expect(result).toBeVisible({ timeout: 30_000 });
    await result.click();
    await expect(page.locator(".vp-doc h1")).toBeVisible();
    expect(page.url()).toContain(
      process.env.SITE_BASE || "/ai-agent-handbook/",
    );
  });
}

test("reading controls, literal templates, image viewer and resume", async ({
  page,
}) => {
  await page.goto("optimization/chapter-20.html");
  await expect(page.locator(".vp-doc")).toContainText("{{input}}");
  await page.getByRole("button", { name: "大号字" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-reading-size",
    "large",
  );
  const heading = page.locator(".vp-doc h2").nth(1);
  await heading.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("handbook:last") || "{}").href,
      ),
    )
    .toContain("#");
  await page.goto("./");
  await expect(page.locator(".continue-reading")).toBeVisible();
  const [resumeBox, resumeGithubBox] = await Promise.all([
    page.locator(".continue-reading").boundingBox(),
    page.locator(".hero-github").boundingBox(),
  ]);
  expect(resumeGithubBox!.y).toBeGreaterThanOrEqual(resumeBox!.y + resumeBox!.height);
  await page.screenshot({ path: "test-results/home-resume-github.png" });
  await page.locator(".continue-reading").click();
  await expect(page.locator(".vp-doc h1")).toContainText("20");
  await expect(page.getByRole("button", { name: "大号字" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("architecture/chapter-01.html");
  const img = page.locator('.vp-doc img[role="button"]').first();
  await img.scrollIntoViewIfNeeded();
  await img.click();
  await expect(page.getByRole("dialog", { name: "图片预览" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "图片预览" }),
  ).not.toBeVisible();
});

test("mobile navigation and readable width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("link", { name: "开始阅读", exact: false }).click();
  await page.getByRole("button", { name: "全书目录" }).click();
  await expect(page.locator(".VPSidebar")).toBeVisible();
  await page
    .locator(".VPSidebar")
    .getByRole("link", { name: "阅读指南", exact: true })
    .click();
  await expect(page.locator(".vp-doc h1")).toHaveText("阅读指南");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/reading-mobile.png",
    fullPage: true,
  });
});

test("desktop and dark reading previews", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("./");
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  await page.goto("build/chapter-03/overview.html");
  await page.screenshot({ path: "test-results/reading-desktop.png" });
  await page.getByRole("switch", { name: "切换深色主题" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.screenshot({ path: "test-results/reading-dark.png" });
});

test("printing loads diagrams outside the viewport", async ({ page }) => {
  await page.goto("build/chapter-03/overview.html");
  await page.evaluate(() => {
    window.print = () => {
      document.documentElement.dataset.printed = "true";
    };
  });
  await page.getByRole("button", { name: "打印本页" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-printed", "true");
  for (const diagram of await page.locator(".mermaid-diagram").all()) {
    await expect(diagram).toHaveAttribute("data-rendered", "true");
  }
});

for (const chapter of pages.filter((p) =>
  /```mermaid/.test(readSource(p.source)),
)) {
  test(`render every Mermaid diagram: ${chapter.href}`, async ({ page }) => {
    const errors: string[] = [];
    const requests: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(chapter.href.slice(1));
    const diagrams = page.locator(".mermaid-diagram");
    const expected = (readSource(chapter.source).match(/```mermaid/g) || [])
      .length;
    await expect(diagrams).toHaveCount(expected);
    for (const diagram of await diagrams.all()) {
      await diagram.scrollIntoViewIfNeeded();
      await expect(diagram).toHaveAttribute("data-rendered", "true");
      await expect(diagram.locator(".diagram-error")).toHaveCount(0);
      await expect(diagram.locator("foreignObject")).toHaveCount(0);
    }
    if (chapter.href === "/build/chapter-03/overview.html") {
      await diagrams.first().screenshot({ path: "test-results/diagram-dagre.png" });
    }
    await diagrams.first().getByRole("button", { name: "查看大图" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    expect(errors).toEqual([]);
    expect(requests.some(url => /\/elk-[^/]+\.js/.test(url))).toBe(false);
    expect(requests.some(url => /\/survey\.md\.[^/]+\.js/.test(url))).toBe(false);
  });
}
