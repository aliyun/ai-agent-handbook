import { expect, test } from "@playwright/test";
import { answers } from "../problems/answers.mjs";

const title = "退款请求超时，Agent 能再发一次吗？";
const articlePath = /\/problems\/q01-refund-timeout\.html$/;

for (const width of [1440, 390]) {
  test(`problem library opens before code challenges in ${width}px navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    if (width < 700) await page.locator(".VPNavBarHamburger").click();
    const nav = page.locator(width < 700 ? ".VPNavScreen" : ".VPNavBar");
    const entry = nav.getByRole("link", { name: "工程问题库", exact: true });
    const challenges = nav.getByRole("link", { name: "在线工程实验", exact: true });
    await expect(challenges).toBeVisible();
    const challengesLink = await challenges.elementHandle();
    expect(await entry.evaluate((node, other) => Boolean(
      node.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING,
    ), challengesLink!)).toBe(true);
    await entry.click();
    const catalog = page.locator(".problem-catalog");
    await expect(catalog.getByRole("heading", { level: 1 })).toHaveText("工程问题库");
    await expect(catalog.getByRole("status")).toHaveText("51 题");
    await expect(catalog.locator(".catalog-id")).toHaveCount(10);
    await expect(catalog.locator(".catalog-id").first()).toHaveText("Q01");
    await expect(catalog.getByRole("combobox", { name: "排序方式" })).toHaveValue("id");
    await expect(catalog.getByRole("combobox", { name: "筛选资源", includeHidden: true })).toHaveCount(0);
    await expect(catalog.getByRole("searchbox")).toHaveAttribute("placeholder", "搜索问题或报错信息");
    await expect(catalog.getByRole("button", { name: /查看依据|了解证据类型|这些问题从哪来/, includeHidden: true })).toHaveCount(0);
    const illustration = catalog.locator(".catalog-plate");
    await expect(illustration).toHaveAttribute("src", /\/problem-field-guide\.svg$/);
    await expect.poll(() => illustration.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    if (width >= 700) {
      await expect(nav.getByRole("link", { name: "工程手册", exact: true })).toHaveAttribute("href", /\/contents\.html$/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await catalog.getByRole("searchbox").fill("Q01");
    await catalog.locator(".catalog-question").click();
    await expect(page).toHaveURL(articlePath);
    await page.reload();
    await expect(page.locator(".vp-doc h1")).toHaveText(title);
    await expect(page.locator(".vp-doc")).toContainText("先查原退款，不要换键重发");
    await expect(page.locator(".vp-doc pre").filter({ hasText: "async function recoverRefund" })).toBeVisible();
    await expect(page.locator(".pager-link.prev")).toHaveCount(0);
    await expect(page.locator(".pager-link.next")).toHaveAttribute("href", /\/problems\/q02-tool-loop\.html$/);
    const timeline = page.getByRole("table", { name: "Agent 所见与支付侧结果的时间线" });
    const observations = timeline.locator("tbody td:nth-child(2)");
    const before = await observations.allTextContents();
    await expect(timeline).toContainText("退款已生效，回执丢失");
    const undelivered = page.getByRole("button", { name: "B · 请求未送达" });
    await undelivered.focus();
    await undelivered.press("Space");
    await expect(undelivered).toHaveAttribute("aria-pressed", "true");
    await expect(timeline).toContainText("支付侧没有收到请求");
    expect(await observations.allTextContents()).toEqual(before);
    await page.getByRole("link", { name: "R01 回归测试", exact: true }).click();
    await expect(page).toHaveURL(/#r01$/);
    await expect(page.locator(".vp-doc pre").filter({ hasText: "node --test problems/examples/q01-r01.test.mjs" })).toBeVisible();
    await page.getByRole("link", { name: "C01 检查清单", exact: true }).click();
    await expect(page).toHaveURL(/#c01$/);
    await expect(page.getByRole("heading", { name: "C01 · 写操作重试检查清单" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator(".vp-doc").getByRole("link", { name: "工程问题库", exact: true }).click();
    await expect(page).toHaveURL(/\/problems\/$/);
  });
}

test("the catalog paginates all 51 IDs and links every question to its full answer", async ({ page }) => {
  const response = await page.goto("problems/");
  expect(response?.ok()).toBe(true);
  const catalog = page.locator(".problem-catalog");
  const topics = catalog.getByRole("complementary", { name: "问题分类" });
  await expect(topics.locator(".catalog-topic-list").getByRole("button")).toHaveCount(13);
  const pager = catalog.getByRole("navigation", { name: "问题分页" });
  const sort = catalog.getByRole("combobox", { name: "排序方式" });
  await expect(sort).toHaveValue("id");
  const excluded = new Set([8, 12, 19, 23, 25, 33, 35, 39, 42, 44]);
  const ids = Array.from({ length: 61 }, (_, i) => i + 1)
    .filter(n => !excluded.has(n)).map(n => `Q${String(n).padStart(2, "0")}`);
  for (let n = 1; n <= Math.ceil(ids.length / 10); n++) {
    const button = pager.getByRole("button", { name: `第 ${n} 页` });
    if (n > 1) await button.click();
    await expect(button).toHaveAttribute("aria-current", "page");
    await expect(catalog.locator(".catalog-id")).toHaveText(ids.slice((n - 1) * 10, n * 10));
    const entries = catalog.locator(".catalog-entry");
    for (const [index, id] of ids.slice((n - 1) * 10, n * 10).entries()) {
      const row = entries.nth(index);
      const path = "/problems/" + answers[id].slug + ".html";
      const href = await row.locator(".catalog-question").getAttribute("href");
      expect(href?.endsWith(path)).toBe(true);
    }
    await expect(entries.locator(".catalog-meta")).toHaveCount(ids.slice((n - 1) * 10, n * 10).length);
    await expect(entries.locator(".catalog-meta").locator("a, button, .catalog-badge")).toHaveCount(0);
    await expect(entries.getByRole("button", { name: "先查什么", includeHidden: true })).toHaveCount(0);
  }
  await sort.selectOption("rec");
  await expect(catalog.locator(".catalog-id").first()).toHaveText("Q55");
  await sort.selectOption("id");
  const search = catalog.getByRole("searchbox", { name: "搜索工程问题" });
  await page.keyboard.press("Control+k");
  await expect(search).toBeFocused();
  await search.fill("Q50");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q50"]);
  await search.clear();
  await expect(pager.getByRole("button", { name: "第 1 页" })).toHaveAttribute("aria-current", "page");
  await catalog.getByRole("combobox", { name: "按项目筛选" }).selectOption("AI Agent Handbook");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q47", "Q48"]);
  await expect(catalog.locator(".catalog-meta")).toHaveText(["部署与发布", "Skill 与自进化"]);
  await expect(catalog.locator("#Q47 .catalog-sources")).toContainText("提案 #40");
  await catalog.locator("#Q47 .catalog-question").click();
  await expect(page).toHaveURL(/q47-release-regressions\.html$/);
  await expect(page.locator(".vp-doc").getByRole("link", { name: "R29 回归测试", exact: true })).toHaveAttribute("href", "#r29");
  await expect(page.locator(".vp-doc").getByRole("link", { name: "C26 检查清单", exact: true })).toHaveAttribute("href", "#c26");
});

test("Q61 is searchable and links to the original case and its regression on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  const search = catalog.getByRole("searchbox");
  await search.fill("标准答案出错了");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q61"]);
  await search.clear();
  await catalog.getByRole("combobox", { name: "按来源筛选" }).selectOption("白皮书企业实践");
  await catalog.getByRole("combobox", { name: "按项目筛选" }).selectOption("STAROps");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q61"]);
  const row = catalog.locator("#Q61");
  const source = row.getByRole("link", { name: "STAROps · 白皮书" });
  const href = new URL((await source.getAttribute("href"))!);
  expect(href.pathname).toMatch(/\/cases\/chapter-25\/aiops-agent-evaluation\.html$/);
  expect(decodeURIComponent(href.hash)).toBe("#评测集的质量检查");
  const opener = row.getByRole("button", { name: "查看 Q61 来源详情" });
  await opener.click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toContainText("一手实践");
  await expect(drawer).toContainText("已核对原文");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await row.locator(".catalog-question").click();
  await expect(page).toHaveURL(/q61-reference-evidence\.html$/);
  const article = page.locator(".vp-doc");
  await article.getByRole("link", { name: "R34 回归测试", exact: true }).click();
  await expect(page).toHaveURL(/#r34$/);
  await expect(article.locator("#r34")).toBeVisible();
  await expect(article.locator("pre").filter({ hasText: "node --test problems/examples/q61-r34.test.mjs" })).toBeVisible();
  await expect(article.locator("a[href*='aiops-agent-evaluation.html#']")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await article.getByRole("link", { name: "Q37", exact: true }).click();
  await expect(page).toHaveURL(/q37-reference-mapping\.html$/);
  await article.locator("a[href$='q61-reference-evidence.html']").click();
  await expect(page).toHaveURL(/q61-reference-evidence\.html$/);
  await page.goto("en/problems/q61-reference-evidence.html");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(article.getByRole("link", { name: "Read Q61 in Chinese" })).toHaveAttribute("href", /\/problems\/q61-reference-evidence\.html$/);
});

test("new release and checklist anchors open directly with ordered question navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("problems/q47-release-regressions.html#r29");
  await expect(page.locator("#r29")).toBeVisible();
  await expect(page.locator("#verify")).toHaveText(/验证方法/);
  await expect(page.locator(".vp-doc pre").filter({ hasText: "node --test problems/examples/q47-r29.test.mjs" })).toBeVisible();
  await page.locator(".pager-link.next").click();
  await expect(page).toHaveURL(/q48-equal-budget\.html$/);
  await page.locator(".pager-link.prev").click();
  await expect(page).toHaveURL(/q47-release-regressions\.html$/);
  await page.goto("problems/q53-state-migration.html#c29");
  await expect(page.locator("#c29")).toHaveText(/C29/);
  await expect(page.locator("#sources")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("en/problems/q47-release-regressions.html");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("link", { name: "Read Q47 in Chinese" })).toHaveAttribute("href", /q47-release-regressions\.html$/);
});

test("the mobile catalog combines search and category filters in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  const search = catalog.getByRole("searchbox", { name: "搜索工程问题" });
  const status = catalog.getByRole("status");
  await expect(search).toBeEnabled();
  const themeSwitch = page.locator(".VPNavBar").getByRole("switch");
  await expect(themeSwitch).toBeVisible();
  await expect(themeSwitch).toHaveAttribute("aria-checked", "false");
  await themeSwitch.click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  const category = catalog.getByRole("combobox", { name: "问题分类" });
  await expect(category).toBeVisible();
  await search.fill("ｑ０６ 中断");
  await expect(status).toHaveText("1 题");
  await expect(catalog.locator(".catalog-question")).toHaveAttribute("href", /q06-resume\.html$/);
  await category.selectOption("上下文与记忆");
  await expect(status).toHaveText("0 题");
  await expect(catalog.getByText("没有符合这些条件的问题")).toBeVisible();
  await search.fill("Q11");
  await expect(status).toHaveText("1 题");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q11"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await catalog.getByRole("button", { name: "清除筛选" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(status).toHaveText("51 题");
});

test("legacy IDs still find their answer through shared search and hash URLs", async ({ page }) => {
  const catalog = page.locator(".problem-catalog");
  for (const url of ["problems/?q=Q08", "problems/#hint-Q08"]) {
    await page.goto(url);
    await expect(catalog.getByRole("searchbox")).toHaveValue("Q08");
    await expect(catalog.locator(".catalog-id")).toHaveText(["Q05"]);
    await expect(catalog.locator(".catalog-question")).toHaveAttribute("href", /q05-retry-budget\.html$/);
    await expect(catalog.locator(".catalog-meta")).not.toContainText("Q08");
  }
  await catalog.locator(".catalog-question").click();
  await expect(page).toHaveURL(/q05-retry-budget\.html$/);
});

test("project and source filters must match the same reference", async ({ page }) => {
  await page.goto("problems/?q=Q55");
  const catalog = page.locator(".problem-catalog");
  const project = catalog.getByRole("combobox", { name: "按项目筛选" });
  const channel = catalog.getByRole("combobox", { name: "按来源筛选" });
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q55"]);
  await project.selectOption({ label: "AgentScope" });
  await channel.selectOption({ label: "GitHub Issues" });
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q55"]);
  const opener = catalog.getByRole("button", { name: "查看 Q55 来源详情" });
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "关闭" })).toBeFocused();
  await expect(dialog.locator(".catalog-ref").first()).toContainText("AgentScope #4233");
  await expect(dialog.getByText(/1 条符合当前项目与来源筛选/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await channel.selectOption({ label: "阿里云开发者社区" });
  await expect(catalog.locator(".catalog-id")).toHaveCount(0);
  await catalog.getByRole("button", { name: "清除筛选" }).click();
  await expect(catalog.getByRole("searchbox")).toBeFocused();
  await expect(catalog.getByRole("status")).toHaveText("51 题");
});

test("Q01 is searchable without becoming part of the book contents", async ({ page }) => {
  await page.goto("contents.html");
  await expect(page.locator(".contents-part")).toHaveCount(7);
  await expect(page.locator('.contents-part a[href*="/problems/"]')).toHaveCount(0);
  await page.getByRole("button", { name: "搜索全书" }).click();
  await page.locator("#localsearch-input").fill("退款请求超时");
  await page.locator('.VPLocalSearchBox .result[href*="/problems/q01-refund-timeout.html"]').first().click();
  await expect(page).toHaveURL(/\/problems\/q01-refund-timeout\.html($|#)/);
  await expect(page.locator(".vp-doc h1")).toHaveText(title);
});

test("Q01 language switch leads to an honest untranslated landing", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("problems/q01-refund-timeout.html");
  await page.locator(".VPNavBarTranslations button").click();
  await page.locator(".VPNavBarTranslations").getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/problems\/q01-refund-timeout\.html$/);
  await expect(page.locator(".vp-doc")).toContainText("has not yet been translated");
  await page.getByRole("link", { name: "Read Q01 in Chinese" }).click();
  await expect(page).toHaveURL(articlePath);
  await expect(page.locator(".vp-doc h1")).toHaveText(title);
});

test("new symptom terms find Q04 and its English switch target is not indexed as a translation", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  await catalog.getByRole("searchbox").fill("缺少参数");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q04"]);
  await catalog.locator(".catalog-question").click();
  await page.locator(".VPNavBarTranslations button").click();
  await page.locator(".VPNavBarTranslations").getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/problems\/q04-tool-arguments\.html$/);
  await expect(page.locator(".vp-doc")).toContainText("has not yet been translated");
  const landing = await request.get(page.url());
  expect(await landing.text()).toMatch(/<meta name="robots" content="noindex">/);
  await page.getByRole("link", { name: "Read Q04 in Chinese" }).click();
  await expect(page).toHaveURL(/\/problems\/q04-tool-arguments\.html$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

  const response = await request.get("sitemap.xml");
  expect(response.ok()).toBe(true);
  const sitemap = await response.text();
  expect(sitemap).toContain("/problems/q04-tool-arguments.html</loc>");
  expect(sitemap).not.toContain("/en/problems/q04-tool-arguments.html");
});

test("a symptom result opens the full answer from the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  await catalog.getByRole("searchbox").fill("记忆冲突");
  const question = catalog.locator("#Q11 .catalog-question");
  await expect(question).toBeVisible();
  await question.press("Enter");
  await expect(page).toHaveURL(/q11-memory-scope\.html$/);
  await page.locator(".vp-doc").getByRole("link", { name: "R08 回归测试", exact: true }).click();
  await expect(page.locator("#r08")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const [id, slug, regression, checklist, sample] of [
  ["Q04", "q04-tool-arguments", "r11", "c10", "resolveOrder"],
  ["Q06", "q06-resume", "r07", "c02", "recoverPublication"],
  ["Q11", "q11-memory-scope", "r08", "c03", "selectAddress"],
  ["Q16", "q16-handoff", "r09", "c04", "checkHandoff"],
  ["Q21", "q21-approval", "r12", "c05", "claim"],
  ["Q26", "q26-trace", "r13", "c06", "tracePath"],
  ["Q31", "q31-cost", "r10", "c07", "summarize"],
  ["Q36", "q36-eval-sampling", "r14", "c08", "selectCases"],
  ["Q41", "q41-replay", "r15", "c09", "replay"],
  ["Q46", "q46-skill-evidence", "r16", "c11", "skillEvidence"],
  ["Q55", "q55-rag-retrieval", "r17", "c12", "bindBatch"],
]) {
  test(`${id} links to a runnable example and review checklist`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto("problems/");
    const catalog = page.locator(".problem-catalog");
    await catalog.getByRole("searchbox").fill(`${regression} ${checklist}`);
    await expect(catalog.locator(".catalog-id")).toHaveText([id]);
    const question = catalog.locator(".catalog-question");
    const title = await question.innerText();
    await expect(question).toHaveAttribute("href", new RegExp(`/${slug}\\.html$`));
    await question.click();
    const doc = page.locator(".vp-doc");
    await expect(doc.locator("h1")).toHaveText(title);
    if (id === "Q06") await expect(doc.getByRole("link", { name: "在线实验", exact: true })).toHaveAttribute("href", /\/challenges\/02-resume\/$/);
    if (id === "Q55") await expect(doc.getByRole("link", { name: "排查实验", exact: true })).toHaveAttribute("href", "#lab");
    await doc.getByRole("link", { name: `${regression.toUpperCase()} 回归测试`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${slug}\\.html#${regression}$`));
    await page.reload();
    await expect(doc.locator("h1")).toHaveText(title);
    await expect(doc.locator("pre").filter({ hasText: sample })).toBeVisible();
    await expect(doc.locator("pre").filter({ hasText: `node --test problems/examples/${id.toLowerCase()}-${regression}.test.mjs` })).toBeVisible();
    await expect(doc.locator(`#${regression}`)).toBeVisible();
    await doc.getByRole("link", { name: `${checklist.toUpperCase()} 检查清单`, exact: true }).click();
    await expect(doc.locator(`#${checklist}`)).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("Q55 separates three retrieval failures and preserves the permission controls", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("problems/q55-rag-retrieval.html");
  const lab = page.getByRole("group", { name: "本地排查实验" });
  const results = lab.getByRole("list", { name: "自动回归结果" });
  const stages = lab.getByRole("list", { name: "检索阶段" });
  for (const [scenario, raw, before] of [
    ["旧切片未入索引", "空", "召回空"],
    ["切片与向量错位", "A-04", "A-04"],
    ["阈值排除正确切片", "A-03", "筛选后空"],
  ]) {
    const button = lab.getByRole("button", { name: scenario });
    await button.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(stages.getByRole("listitem").nth(2)).toContainText(raw);
    await expect(results.getByRole("listitem").first()).toContainText(before);
    await expect(results.getByText("未通过", { exact: true })).toHaveCount(1);
    await lab.getByRole("button", { name: "应用修复并回归" }).click();
    await expect(lab.locator("p.evidence")).toContainText("松桥站");
    await expect(results.getByText("通过", { exact: true })).toHaveCount(6);
    await expect(results.getByRole("listitem").filter({ hasText: "正确身份" })).toContainText("R-01");
    await expect(results.getByRole("listitem").filter({ hasText: "错误租户同角色" })).toContainText("拒答");
    await expect(results.getByRole("listitem").filter({ hasText: "同租户错误角色" })).toContainText("拒答");
    await lab.getByRole("button", { name: "重置实验" }).click();
    await expect(results.getByText("未通过", { exact: true })).toHaveCount(1);
  }
  const checklist = page.getByRole("group", { name: "手动回归验收" });
  await checklist.getByRole("checkbox").first().check();
  await expect(checklist.getByRole("status")).toHaveText("手动验收 1 / 5");
  await checklist.getByRole("button", { name: "清空勾选" }).click();
  await expect(checklist.getByRole("status")).toHaveText("手动验收 0 / 5");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("en/problems/q55-rag-retrieval.html");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await page.getByRole("link", { name: "Read Q55 in Chinese" }).click();
  await expect(page).toHaveURL(/\/ai-agent-handbook\/problems\/q55-rag-retrieval\.html$/);
  const sitemap = await request.get("sitemap.xml");
  expect(await sitemap.text()).not.toContain("/en/problems/q55-rag-retrieval.html");
});

test("Q31 recomputes cost per success, caps failures, and handles zero successes", async ({ page }) => {
  await page.goto("problems/q31-cost.html");
  const lab = page.getByRole("group", { name: "模型分流成本试算" });
  const [retries, failures] = [lab.getByRole("slider").first(), lab.getByRole("slider").last()];
  await expect(lab).toContainText("11.25 点");
  await failures.press("Home");
  await retries.press("ArrowRight");
  await expect(lab).toContainText("与基线持平");
  await retries.press("End");
  await failures.press("End");
  await expect(lab).toContainText("无法计算单位成本");
  await retries.press("Home");
  await expect(retries).toHaveValue("0");
  await expect(failures).toHaveValue("0");
  await expect(failures).toBeDisabled();
  await expect(lab).toContainText("4.00 点");
  const reset = lab.getByRole("button", { name: "恢复初始值" });
  await reset.click();
  await expect(retries).toHaveValue("5");
  await expect(failures).toHaveValue("2");
  await expect(lab).toContainText("11.25 点");
  await retries.press("Home");
  await retries.press("ArrowRight");
  await failures.press("End");
  await expect(failures).toHaveValue("1");
  await reset.click();
  await expect(retries).toHaveValue("5");
  await expect(failures).toHaveValue("2");
  await expect(lab).toContainText("11.25 点");
});
