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
    await expect(page.locator(".vp-doc h1")).toHaveText("Agent 工程问题库");
    const catalog = page.locator(".problem-catalog");
    await expect(catalog.getByRole("status")).toHaveText("显示 50 / 50 个问题");
    await expect(catalog.getByRole("listitem")).toHaveCount(50);
    await expect(catalog.locator('a[href*="/problems/q01-refund-timeout.html"]')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await catalog.getByRole("link", { name: title, exact: true }).click();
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

test("the problem catalog lists all 50 IDs with resources and distinguishes unpublished answers", async ({ page }) => {
  const response = await page.goto("problems/");
  expect(response?.ok()).toBe(true);
  const catalog = page.locator(".problem-catalog");
  const entries = catalog.getByRole("listitem");
  await expect(catalog.locator("p").first()).toContainText("50 个问题，其中 1 个已发布完整解答");
  await expect(catalog.getByRole("heading", { level: 2 })).toHaveCount(10);
  await expect(catalog.locator(".catalog-id")).toHaveText(
    Array.from({ length: 50 }, (_, i) => `Q${String(i + 1).padStart(2, "0")}`),
  );
  await expect(catalog.getByText("待发布", { exact: true })).toHaveCount(49);
  await expect(catalog.getByText("完整解答", { exact: true }).and(catalog.locator(".catalog-status"))).toHaveCount(1);
  await expect(catalog.getByRole("link", { name: /^相关章节：/ })).toHaveCount(50);
  await expect(catalog.getByRole("link", { name: "代码实战", exact: true })).toHaveCount(4);
  await expect(entries.last()).toContainText("线上效果下降，应该回退哪个版本的配置或经验？");
  await expect(entries.last().getByRole("link")).toHaveAttribute("href", /\/optimization\/chapter-23\.html$/);
});

test("the mobile catalog filters by number, keyword, topic, and available resources", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("problems/");
  const catalog = page.locator(".problem-catalog");
  const search = catalog.getByRole("searchbox", { name: "搜索工程问题" });
  const topic = catalog.getByRole("combobox", { name: "主题" });
  const resource = catalog.getByRole("combobox", { name: "资源" });
  const status = catalog.getByRole("status");
  await search.fill("ｑ０６ 中断");
  await expect(status).toHaveText("显示 1 / 50 个问题");
  await expect(catalog.getByRole("link", { name: "代码实战" })).toHaveAttribute("href", /\/challenges\/02-resume\/$/);
  await resource.selectOption("answer");
  await expect(status).toHaveText("显示 0 / 50 个问题");
  await expect(catalog.getByText("没有匹配的问题。", { exact: false })).toBeVisible();
  await catalog.getByRole("button", { name: "清除筛选" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(status).toHaveText("显示 50 / 50 个问题");
  await topic.selectOption("memory");
  await expect(status).toHaveText("显示 5 / 50 个问题");
  await resource.selectOption("challenge");
  await expect(status).toHaveText("显示 1 / 50 个问题");
  await expect(catalog.getByRole("listitem")).toContainText("Q11");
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
