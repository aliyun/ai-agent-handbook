import { expect, test } from "@playwright/test";
import catalog from "../problems/catalog.json" with { type: "json" };
import { answers } from "../problems/answers.mjs";

const base = process.env.SITE_BASE || "/ai-agent-handbook/";

for (const width of [1440, 390]) {
  test(`Chinese problem atlas, source audit and catalog filters at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("problems/");
    const map = page.locator("#atlas");
    const nodes = map.locator(".hit.q");
    const getQuestion = (id: string) => map.locator(`.hit.q[data-id="${id}"]`);
    await expect(nodes).toHaveCount(catalog.questions.length);
    await expect(map.locator(".hit.group")).toHaveCount(catalog.topics.length);
    await expect(map.locator("#wires path").first()).toBeAttached();
    await expect(map.locator("#stage")).toBeVisible();
    await page.screenshot({ path: `test-results/atlas-overview-${width}.png` });
    await getQuestion("Q01").press("Enter");
    await expect(map.locator("#side-title")).toBeFocused();
    await expect(map.locator("#side .primary")).toHaveAttribute("href", base + "problems/" + answers.Q01.slug + ".html");
    await expect(map.locator("#side details")).toHaveCount(catalog.questions.find((q) => q.id === "Q01")!.refs.length);
    await map.locator("#sideClose").press("Enter");
    await expect(map.locator("#side")).toBeHidden();
    await expect(getQuestion("Q01")).toBeFocused();
    await getQuestion("Q01").click();
    const tag = map.locator("[data-mech]").first();
    const check = await tag.getAttribute("data-mech");
    const related = await map.locator(`#wires path[data-m="${check}"]`).count();
    await tag.click();
    await expect(map.locator("#side .smallQ")).toHaveCount(related);
    await expect(page.locator(".catalog-heading [role=status]")).toHaveText(`${related} 题`);
    await map.locator("#sideClose").click();
    await expect(map.locator("#side")).toBeHidden();
    await expect(page.locator(".catalog-heading [role=status]")).toHaveText(`${related} 题`);
    const overview = map.locator('[data-mode="all"]');
    await overview.click();
    await page.locator("#query").fill("Q01");
    await expect(map.locator(".hit.q:not(.off)")).toHaveCount(1);
    await expect(map.locator("#side .smallQ")).toContainText("Q01");
    await overview.click();
    await expect(page.locator("#query")).toHaveValue("");
    await map.locator('[data-mode="p"]').click();
    await map.locator('[data-choose="AgentScope"]').click();
    await expect(page.locator("#project")).toHaveValue("AgentScope");
    const domain = map.locator('[data-mode="g"]');
    await domain.press("Enter");
    await expect(domain).toHaveAttribute("aria-expanded", "true");
    await expect(map.locator("#pfind")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(domain).toBeFocused();
    await domain.click();
    await map.locator('[data-choose="0"]').click();
    await expect(page.locator("#project")).toHaveValue("");
    await expect(page.locator("#cat")).toHaveValue(catalog.topics[0].name);
    await overview.click();
    await map.locator("#size").click();
    await expect(map).toHaveClass(/wide/);
    await expect(page.locator("#expandedMap")).toBeVisible();
    await expect(map.locator("#size")).toBeFocused();
    await page.locator("#query").evaluate((el: HTMLElement) => el.focus());
    await expect(map.locator("#size")).toBeFocused();
    await map.locator("#in").click();
    await expect(map.locator("#percent")).toHaveText("138%");
    await map.locator("#reset").click();
    await expect(map.locator("#percent")).toHaveText("100%");
    await page.keyboard.press("Escape");
    await expect(map).not.toHaveClass(/wide/);
    await expect(map.locator("#size")).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await page.locator(".catalog-rules").click();
    const rules = page.locator("#method");
    await expect(rules).toBeVisible();
    await expect(rules.locator("h2")).toHaveText("选题规则与数据来源");
    await expect(rules.locator(".criteria dt")).toHaveCount(4);
    await rules.locator("#methodLang").press("Enter");
    await expect(rules.locator("#methodLang")).toBeFocused();
    await expect(rules.locator("h2")).toHaveText("Selection criteria & data sources");
    const sourceTab = rules.locator('#tabs [data-tab="1"]');
    await sourceTab.press("Enter");
    await expect(sourceTab).toBeFocused();
    await expect(rules.locator("#directory details")).toHaveCount(Object.keys(catalog.sources).length);
    await rules.locator("#sfind").fill("Q01");
    await expect(rules.locator("#directory details")).toHaveCount(catalog.questions.find((q) => q.id === "Q01")!.refs.length);
    await rules.locator('#tabs [data-tab="2"]').click();
    await expect(rules.locator("#sampleSummary tbody tr")).toHaveCount(10);
    await expect(rules.locator(".facts b")).toHaveText(["5,423", "400", "241"]);
    await page.keyboard.press("Escape");
    await expect(rules).toBeHidden();
    await expect(page.locator(".catalog-rules")).toBeFocused();
    await expect(overview).toContainText("全景");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}

test("previewing a problem outside a deep-linked filter does not reset the directory", async ({ page }) => {
  for (const entry of ["?q=Q01", "#Q08"]) {
    await page.goto("problems/" + entry);
    const map = page.locator("#atlas");
    const original = page.url();
    const expected = entry.startsWith("?") ? "Q01" : "Q05";
    await expect(page.locator(".catalog-id")).toHaveText([expected]);
    const unrelated = map.locator('.hit.q[data-id="Q02"]');
    await unrelated.press("Enter");
    await expect(map.locator("#side")).toContainText("此题不在当前筛选结果中");
    await expect(page).toHaveURL(original);
    await expect(page.locator(".catalog-id")).toHaveText([expected]);
    await map.locator("#backList").press("Enter");
    await expect(map.locator("#side .smallQ")).toContainText(expected);
  }
});

test("the Chinese directory works if the map could not be downloaded", async ({ page }) => {
  await page.route(/\/assets\/chunks\/(model|mount)\.[^/]+\.js$/, (route) => route.abort());
  await page.goto("problems/");
  await expect(page.getByText("分布图暂时无法加载", { exact: false })).toBeVisible();
  await page.locator("#query").fill("Q01");
  await expect(page.locator(".catalog-id")).toHaveText("Q01");
  await page.locator(".catalog-rules").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("every Chinese answer remains linkable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + base + "problems/");
    const fallback = page.locator("noscript .catalog-atlas-fallback");
    await fallback.locator("summary").click();
    await expect(fallback.getByRole("link")).toHaveCount(catalog.questions.length);
    await expect(fallback.getByRole("link", { name: /^Q61/ })).toHaveAttribute("href", base + "problems/" + answers.Q61.slug + ".html");
  } finally {
    await context.close();
  }
});
