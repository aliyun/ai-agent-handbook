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
    const challenges = nav.getByRole("link", { name: "代码实战", exact: true });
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

test("the catalog paginates all 50 IDs and labels chapter links separately from the published answer", async ({ page }) => {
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
    await expect(catalog.locator(".catalog-resource").filter({ hasText: "完整解答" })).toHaveCount(n === 1 ? 1 : 0);
    await expect(catalog.locator(".catalog-question[aria-describedby]")).toHaveCount(n === 1 ? 9 : 10);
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
  await resource.selectOption("checklist");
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
  await expect(catalog.getByRole("link", { name: "代码实战" })).toHaveAttribute("href", /\/challenges\/02-resume\/$/);
  await resource.selectOption("answer");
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
