import { expect, test } from "@playwright/test";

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
    await expect(catalog.getByRole("status")).toHaveText("50 个问题");
    await expect(catalog.getByRole("listitem")).toHaveCount(10);
    const illustration = catalog.locator(".catalog-plate");
    await expect(illustration).toHaveAttribute("src", /\/problem-field-guide\.svg$/);
    await expect.poll(() => illustration.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    if (width >= 700) {
      await expect(nav.getByRole("link", { name: "工程手册", exact: true })).toHaveAttribute("href", /\/contents\.html$/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await catalog.getByRole("link", { name: "退款请求超时，能再发一次吗？", exact: true }).click();
    await expect(page).toHaveURL(articlePath);
    await page.reload();
    await expect(page.locator(".vp-doc h1")).toHaveText(title);
    await expect(page.locator(".vp-doc")).toContainText("先查原退款，不要换键重发");
    await expect(page.locator(".vp-doc pre").filter({ hasText: "async function recoverRefund" })).toBeVisible();
    await expect(page.locator(".pager-link")).toHaveCount(0);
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

test("the catalog paginates all 50 IDs and labels chapter links separately from published answers", async ({ page }) => {
  const response = await page.goto("problems/");
  expect(response?.ok()).toBe(true);
  const catalog = page.locator(".problem-catalog");
  const topics = catalog.getByRole("complementary", { name: "问题分类" });
  await expect(topics.getByRole("button")).toHaveCount(11);
  await expect(topics.locator("small")).toHaveText(["50", ...Array(10).fill("5")]);
  const pager = catalog.getByRole("navigation", { name: "问题分页" });
  await expect(pager.getByRole("button")).toHaveCount(5);
  for (let n = 1; n <= 5; n++) {
    const button = pager.getByRole("button", { name: `第 ${n} 页` });
    if (n > 1) await button.click();
    await expect(button).toHaveAttribute("aria-current", "page");
    await expect(catalog.locator(".catalog-id")).toHaveText(
      Array.from({ length: 10 }, (_, i) => `Q${String((n - 1) * 10 + i + 1).padStart(2, "0")}`),
    );
    const published = [3, 2, 2, 2, 2][n - 1];
    await expect(catalog.locator(".catalog-resource").filter({ hasText: "完整解答" })).toHaveCount(published);
    await expect(catalog.getByRole("button", { name: "先查什么" })).toHaveCount(10);
    for (const hint of await catalog.locator(".catalog-hint").allTextContents()) expect(hint.trim()).toBeTruthy();
    await expect(catalog.locator(".catalog-question[aria-describedby]")).toHaveCount(10 - published);
  }
  const last = catalog.getByRole("link", { name: "线上效果下降，应该回退哪个版本的配置或经验？" });
  await expect(last).toHaveAttribute("href", /\/optimization\/chapter-23\.html$/);
  await expect(last).toHaveAccessibleDescription(/相关章节：\s*第 23 章/);
  const search = catalog.getByRole("searchbox", { name: "搜索工程问题" });
  await page.keyboard.press("Control+k");
  await expect(search).toBeFocused();
  await search.fill("Q50");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q50"]);
  await search.clear();
  await expect(pager.getByRole("button", { name: "第 1 页" })).toHaveAttribute("aria-current", "page");
  const resource = catalog.getByRole("combobox", { name: "筛选资源" });
  await resource.selectOption("challenge");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q01", "Q06", "Q11", "Q31"]);
  for (const type of ["checklist", "regression", "answer"]) {
    await resource.selectOption(type);
    await expect(catalog.getByRole("status")).toHaveText("11 个问题");
    await expect(catalog.locator(".catalog-id")).toHaveText([
      "Q01", "Q04", "Q06", "Q11", "Q16", "Q21", "Q26", "Q31", "Q36", "Q41",
    ]);
    await pager.getByRole("button", { name: "第 2 页" }).click();
    await expect(catalog.locator(".catalog-id")).toHaveText(["Q46"]);
  }
  await search.fill("退款超时");
  await expect(catalog.getByRole("link", { name: "检查清单" })).toHaveAttribute("href", /q01-refund-timeout\.html#c01$/);
});

test("the mobile catalog scrolls its categories and combines search and resource filters", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  const search = catalog.getByRole("searchbox", { name: "搜索工程问题" });
  const resource = catalog.getByRole("combobox", { name: "筛选资源" });
  const status = catalog.getByRole("status");
  const themeSwitch = page.locator(".VPNavBar").getByRole("switch");
  await expect(themeSwitch).toBeVisible();
  await expect(themeSwitch).toHaveAttribute("aria-checked", "false");
  await themeSwitch.click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  expect(await catalog.locator(".catalog-topic-list").evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  await search.fill("ｑ０６ 中断");
  await expect(status).toHaveText("1 个问题");
  await expect(catalog.getByRole("link", { name: "在线工程实验" })).toHaveAttribute("href", /\/challenges\/02-resume\/$/);
  await resource.selectOption("answer");
  await expect(status).toHaveText("1 个问题");
  await expect(catalog.locator(".catalog-question")).toHaveAttribute("href", /q06-resume\.html$/);
  await search.fill("Q07");
  await expect(status).toHaveText("0 个问题");
  await expect(catalog.getByText("没有匹配的问题。", { exact: false })).toBeVisible();
  await catalog.getByRole("button", { name: "清除筛选" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(status).toHaveText("50 个问题");
  const topic = catalog.getByRole("button", { name: "上下文与记忆", exact: true });
  await topic.click();
  await expect(topic).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText("5 个问题");
  await resource.selectOption("challenge");
  await expect(status).toHaveText("1 个问题");
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q11"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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

test("symptom search opens a keyboard-accessible check without following a chapter link", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  const search = catalog.getByRole("searchbox");
  await search.fill("记忆冲突");
  const toggle = catalog.getByRole("button", { name: "先查什么" });
  await expect(catalog.locator(".catalog-id")).toHaveText(["Q12"]);
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#hint-Q12")).toBeVisible();
  await expect(page.locator("#hint-Q12")).toContainText("有效期");
  await expect(page).toHaveURL(/\/problems\/$/);
  await search.fill("断点续跑");
  await expect(page.locator("#hint-Q06")).toBeHidden();
  await toggle.click();
  await expect(page.locator("#hint-Q06")).toBeVisible();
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
    await expect(catalog.getByRole("link", { name: "检查清单" })).toHaveAttribute("href", new RegExp(`/${slug}\\.html#${checklist}$`));
    await catalog.getByRole("link", { name: "回归测试" }).click();
    await expect(page).toHaveURL(new RegExp(`/${slug}\\.html#${regression}$`));
    await page.reload();
    const doc = page.locator(".vp-doc");
    await expect(doc.locator("h1")).toHaveText(title);
    await expect(doc.locator("pre").filter({ hasText: sample })).toBeVisible();
    await expect(doc.locator("pre").filter({ hasText: `node --test problems/examples/${id.toLowerCase()}-${regression}.test.mjs` })).toBeVisible();
    await expect(doc.locator(`#${regression}`)).toBeVisible();
    await doc.getByRole("link", { name: `${checklist.toUpperCase()} 检查清单`, exact: true }).click();
    await expect(doc.locator(`#${checklist}`)).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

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
