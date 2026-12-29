import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { DomUtils } from "htmlparser2";
import { englishProblemReadingOrder, englishReadingOrder, pages, root } from "../.vitepress/book.mjs";
import { attr, parseHtml, parseXml, select, text } from "../.vitepress/html.mjs";
import { legacyHeadingIds } from "../.vitepress/markdown.mjs";
import { levels } from "../challenges/levels.mjs";
import { answers } from "../problems/answers.mjs";

const checkedPages = [...pages, { href: "/challenges/" },
  ...["/games/", "/games/harbour/", "/games/ridge/", "/games/expedition/", "/games/legacy-map.html",
    "/games/lighthouse.html", "/games/audit-sea.html", "/games/abyssal-sea.html", "/games/echo-theater.html"].map(href => ({ href })), ...levels
  .filter(level => level.status === "available")
  .map(level => ({ href: `/challenges/${level.id}/` }))];
const base = process.env.SITE_BASE || "/ai-agent-handbook/";
const output = path.join(root, ".vitepress/dist");
const origin = "https://book.test";
const assembled = process.argv.includes("--assembled");
if (assembled) {
  const manifest = JSON.parse(readFileSync(path.join(output, "handbook-ui/release.json"), "utf8"));
  assert.equal(manifest.name, "handbook-ui");
}
const errors = [];
const cache = new Map();
const headingSelector = ":is(h1, h2, h3, h4, h5, h6)";
const selectedText = (doc, selector) => select(doc, selector).map(el => text(el)).join("");
function fileFor(pathname) {
  if (!pathname.startsWith(base)) return null;
  const relative = decodeURIComponent(pathname.slice(base.length));
  let file = path.join(output, relative);
  if (!file.startsWith(output + path.sep) && file !== output) return null;
  if (existsSync(file) && statSync(file).isDirectory())
    file = path.join(file, "index.html");
  return file;
}
function document(file) {
  if (!cache.has(file)) cache.set(file, parseHtml(readFileSync(file, "utf8")));
  return cache.get(file);
}
for (const page of checkedPages) {
  const url = new URL(base + page.href.slice(1), origin);
  const file = fileFor(url.pathname);
  assert.ok(file && existsSync(file), `Missing built page: ${page.href}`);
  const doc = document(file);
  if (page.href === "/games/audit-sea.html") {
    assert.ok(selectedText(doc, "title").includes("边界海关"), "导航宿主必须有页面标题");
    assert.equal(select(doc, "#firstLayer, #seaLayer, #thirdLayer, #mapLayer").length, 4, "导航宿主必须包含地图和三关独立图层");
  } else if (page.href === "/games/harbour/") {
    assert.ok(selectedText(doc, "title") && select(doc, "#dock").length, "沉港自由潜游必须包含标题和渲染容器");
  } else assert.ok(select(doc, "h1").length, `Missing page title: ${page.href}`);
  if (pages.includes(page))
    assert.equal(select(doc, "h1").length, 1, `Every book page must have one H1: ${page.href}`);
  for (const [currentId, oldIds] of Object.entries(legacyHeadingIds[page.href] || {})) {
    const current = select(doc, `${headingSelector}[id]`).filter(el => attr(el, "id") === currentId);
    assert.equal(current.length, 1, `Missing current heading: ${page.href}#${currentId}`);
    for (const oldId of [oldIds].flat()) {
      const legacy = select(doc, "[id]").filter(el => attr(el, "id") === oldId);
      assert.equal(legacy.length, 1, `Missing or duplicated legacy anchor: ${page.href}#${oldId}`);
      assert.equal(legacy[0].parent, current[0], `Legacy anchor must target its heading: ${page.href}#${oldId}`);
    }
  }
  for (const element of select(doc, "a[href], img[src], script[src], link[href]")) {
    const raw = attr(element, "href") || attr(element, "src");
    if (!raw || /^(mailto:|tel:|data:|javascript:)/.test(raw)) continue;
    let target = new URL(raw, url);
    if (assembled && target.href.startsWith("https://aliyun.github.io/ai-agent-handbook/"))
      target = new URL(base + target.href.slice("https://aliyun.github.io/ai-agent-handbook/".length), origin);
    if (target.origin !== origin) continue;
    const linkedFile = fileFor(target.pathname);
    if (!linkedFile || !existsSync(linkedFile)) {
      errors.push(`${page.href}: missing ${raw}`);
      continue;
    }
    if (target.hash && linkedFile.endsWith(".html")) {
      const id = decodeURIComponent(target.hash.slice(1));
      // VitePress adds this accessible anchor in the browser layout.
      if (
        id !== "VPContent" &&
        !select(document(linkedFile), "[id]").some(el => attr(el, "id") === id)
      )
        errors.push(`${page.href}: missing anchor ${raw}`);
    }
  }
}
const sitemap = parseXml(readFileSync(path.join(output, "sitemap.xml"), "utf8"));
// Match unprefixed sitemap loc elements, not extension entries such as image:loc.
const indexedPaths = new Set(select(sitemap, "loc").map(el => new URL(text(el)).pathname));
const alternatePaths = new Set(select(sitemap, '[rel="alternate"][href]')
  .map(el => new URL(attr(el, "href")).pathname));
const withBase = href => base + href.slice(1);
const pageDocument = href => document(fileFor(withBase(href)));
const hasNoindex = doc => select(doc, "head meta[name]").some(el =>
  /^(?:robots|googlebot|bingbot)$/i.test(attr(el, "name")) &&
  /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(attr(el, "content") ?? ""),
);
const englishProblems = new Map(englishProblemReadingOrder.map(page => [page.problemId, page]));
const problemRoutes = new Set(["/problems/", ...Object.values(answers).map(({ slug }) => `/problems/${slug}.html`)]);
const translatedChapters = new Map(englishReadingOrder.filter(page =>
  page.chapter != null && !page.translationPending && page.href === "/en" + page.originalHref,
).map(page => [page.href, page]));
const han = /\p{Script=Han}/u;
const cleanText = value => value.replace(/\u200b/g, "").replace(/\s+/g, " ").trim();
function checkIndexedPair(original, translated, englishDoc) {
  assert.ok(indexedPaths.has(withBase(original)), `Sitemap omits ${original}`);
  assert.ok(indexedPaths.has(withBase(translated)), `Sitemap omits ${translated}`);
  assert.ok(!hasNoindex(englishDoc), `${translated}: published translation must not be noindex`);
  assert.match(attr(select(englishDoc, "html")[0], "lang") ?? "", /^en(?:-|$)/i, `${translated}: wrong rendered language`);
}
for (const page of pages.filter(page => page.translationPending && !page.href.startsWith("/en/problems/"))) {
  const pathname = withBase(page.href);
  assert.ok(hasNoindex(pageDocument(page.href)), `${page.href}: pending translation must remain noindex`);
  assert.ok(!indexedPaths.has(pathname) && !alternatePaths.has(pathname), `${page.href}: pending translation must be absent from sitemap entries and alternates`);
}

function articleDestinations(doc, href, english = false) {
  const urls = new Set();
  for (const el of select(doc, ".vp-doc a[href]:not(.header-anchor), .vp-doc img[src]")) {
    const raw = attr(el, "href") ?? attr(el, "src");
    const url = new URL(raw, new URL(withBase(href), origin));
    if (english && url.origin === origin && url.pathname.startsWith(base)) {
      const pathname = "/" + url.pathname.slice(base.length);
      assert.ok(!problemRoutes.has(pathname), `${href}: untranslated cross-problem link ${raw}`);
      const chapter = translatedChapters.get(pathname);
      if (pathname.startsWith("/en/problems/") && problemRoutes.has(pathname.slice(3))) {
        url.pathname = withBase(pathname.slice(3));
      } else if (chapter && (!url.hash || chapter.headers?.some(heading => heading.slug === decodeURIComponent(url.hash.slice(1))))) {
        url.pathname = withBase(chapter.originalHref);
      }
    }
    urls.add(url.href);
  }
  return [...urls].sort();
}
function headingIds(heading) {
  return [attr(heading, "id"), ...select(heading, ":scope > span[id]").map(el => attr(el, "id"))].filter(Boolean).sort();
}
function codeBlocks(doc, language) {
  return select(doc, `.vp-doc div.language-${language} pre`).map(el => text(el).trim());
}
function sectionSiblings(headings, anchor) {
  const section = [];
  const heading = headings.find(el => attr(el, "id") === anchor);
  if (!heading) return section;
  for (let sibling = DomUtils.nextElementSibling(heading); sibling; sibling = DomUtils.nextElementSibling(sibling)) {
    if (/^h[1-6]$/.test(sibling.name)) break;
    section.push(sibling);
  }
  return section;
}
function sectionDescendants(section, selector) {
  // Search inside each sibling, not the sibling itself.
  return section.flatMap(el => select(el, selector));
}
function hasListItemAncestor(element) {
  for (let parent = element.parent; parent; parent = parent.parent) {
    if (parent.name === "li") return true;
  }
  return false;
}
function checklistSize(headings, anchor) {
  const section = sectionSiblings(headings, anchor);
  return sectionDescendants(section, "li, input[type=checkbox]").filter(el =>
    el.name === "li" || !hasListItemAncestor(el),
  ).length + sectionDescendants(section, "pre")
    .flatMap(el => text(el).match(/^\s*[-*+] \[[ xX]\] \S/gm) ?? []).length;
}
for (const [id, { slug, test, checklist, challenge, labAnchor }] of Object.entries(answers)) {
  const route = `/problems/${slug}.html`;
  const translated = `/en${route}`;
  const doc = pageDocument(route);
  const englishDoc = pageDocument(translated);
  checkIndexedPair(route, translated, englishDoc);
  const headings = select(doc, `.vp-doc ${headingSelector}`);
  const englishHeadings = select(englishDoc, `.vp-doc ${headingSelector}`);
  assert.ok(headings.some(el => text(el).includes("验证方法")), `${id}: missing rendered verification method`);
  assert.deepEqual(englishHeadings.map(el => el.name), headings.map(el => el.name), `${id}: rendered heading structure differs`);
  for (const [i, heading] of headings.entries()) {
    const englishHeading = englishHeadings[i];
    const label = cleanText(text(englishHeading));
    assert.ok(label && !han.test(label), `${id}: missing or untranslated English heading at position ${i + 1}`);
    assert.deepEqual(headingIds(englishHeading), headingIds(heading), `${id}: missing rendered heading ID or language-switch alias at position ${i + 1}`);
  }
  const title = englishProblems.get(id)?.title;
  assert.ok(title && selectedText(englishDoc, "title").includes(title), `${id}: rendered title does not match the English page registry`);
  assert.deepEqual(articleDestinations(englishDoc, translated, true), articleDestinations(doc, route), `${id}: rendered link or image destinations differ`);
  for (const anchor of [test, checklist, labAnchor].filter(Boolean)) {
    for (const [language, collection] of [["Chinese", headings], ["English", englishHeadings]])
      assert.equal(collection.filter(el => attr(el, "id") === anchor).length, 1, `${id}: missing or duplicate ${language} rendered resource #${anchor}`);
  }
  if (test) {
    const command = `node --test problems/examples/${id.toLowerCase()}-${test}.test.mjs`;
    assert.ok(select(englishDoc, ".vp-doc pre").some(el => text(el).trim() === command), `${id}: missing rendered English regression command`);
    const snippets = codeBlocks(doc, "js");
    assert.ok(snippets.length, `${id}: missing Chinese rendered code include`);
    assert.deepEqual(codeBlocks(englishDoc, "js"), snippets, `${id}: rendered English code include differs`);
  }
  if (checklist) {
    const size = checklistSize(headings, checklist);
    assert.ok(size > 0, `${id}: missing Chinese rendered checklist contents`);
    assert.equal(checklistSize(englishHeadings, checklist), size, `${id}: missing or incomplete English rendered checklist`);
  }
  if (labAnchor) {
    const lab = sectionSiblings(englishHeadings, labAnchor);
    assert.ok(sectionDescendants(lab, "button, input, select").length, `${id}: missing embedded English lab controls`);
  }
  if (challenge) {
    assert.ok(existsSync(path.join(output, "challenges", challenge, "index.html")), `${id}: missing standalone lab`);
    assert.ok(select(englishDoc, `.vp-doc a[href="${withBase(`/challenges/${challenge}/`)}"]`).length, `${id}: missing English link to the standalone lab`);
  }
}

const indexDoc = pageDocument("/problems/");
const englishIndexDoc = pageDocument("/en/problems/");
checkIndexedPair("/problems/", "/en/problems/", englishIndexDoc);
const indexTitle = cleanText(selectedText(englishIndexDoc, ".problem-catalog h1"));
assert.ok(indexTitle && !han.test(indexTitle), "Problems index: missing rendered English catalog title");
const indexIds = doc => select(doc, ".problem-catalog [id]").map(el => attr(el, "id"));
// The heading has a locale-specific legacy slug; the catalog controls,
// category links and visible question IDs are shared deep-link targets.
const titleAliases = new Set(["agent-工程问题库", "agent-engineering-problems"]);
const rowIds = doc => select(doc, ".problem-catalog .catalog-entry[id]").map(el => attr(el, "id"));
const ids = rowIds(englishIndexDoc);
assert.ok(ids.length, "Problems index: missing rendered English catalog entries");
if (assembled) {
  const homeDoc = pageDocument("/");
  const englishHome = pageDocument("/en/");
  const sections = doc => select(doc, "main section[id]").map(el => attr(el, "id"));
  assert.deepEqual(sections(englishHome), sections(homeDoc), "The assembled homepages must share the same sections and order");
  assert.equal(attr(select(homeDoc, ".language")[0], "href"), "en/");
  assert.equal(attr(select(englishHome, ".language")[0], "href"), "../");
  assert.ok(!han.test(selectedText(englishHome, "main")), "Untranslated text on the English homepage");
  for (const [doc, section] of [[homeDoc, "#home"], [englishHome, "#home"], [indexDoc, "#library"]]) {
    assert.equal(select(doc, section).length, 1, `Missing standalone section ${section}`);
    assert.equal(select(doc, 'script[src$="handbook-ui/shared.js"]').length, 1, `Missing standalone script for ${section}`);
    assert.equal(select(doc, "a[data-go]:not([href]), a[data-issue]:not([href])").length, 0, `Missing fallback link for ${section}`);
  }
  const zhLinks = select(indexDoc, "#records a.fallback-answer");
  assert.equal(zhLinks.length, Object.keys(answers).length, "Problems index: missing static answer links");
  for (const [id, { slug }] of Object.entries(answers)) {
    const [link] = select(indexDoc, `#records li[id="${id}"] a.fallback-answer`);
    assert.equal(attr(link, "href"), `${slug}.html`, `Missing static answer link for ${id}`);
  }
} else {
  assert.deepEqual(indexIds(englishIndexDoc).filter(id => !titleAliases.has(id)).sort(),
    indexIds(indexDoc).filter(id => !titleAliases.has(id)).sort(), "Problems index: shared rendered anchors differ");
  assert.deepEqual(rowIds(indexDoc), ids, "Problems index: initial rendered question IDs differ");
}
for (const id of ids) {
  const entry = englishProblems.get(id);
  const links = select(englishIndexDoc, `.catalog-entry[id="${id}"] a.catalog-question`);
  assert.ok(entry && links.length === 1, `Problems index: missing English answer link for ${id}`);
  const [link] = links;
  assert.equal(attr(link, "href"), withBase(entry.href), `Problems index: wrong English answer route for ${id}`);
  const title = cleanText(text(link));
  const expectedTitle = cleanText(entry.title.replace(new RegExp(`^${id}\\s*[:·–—-]\\s*`), ""));
  assert.equal(title, expectedTitle, `Problems index: English question title differs from the registered answer for ${id}`);
}

for (const level of levels) {
  const dir = path.join(output, "challenges", level.id);
  if (level.status === "planned") {
    assert.ok(!existsSync(dir), `筹备中的关卡不应生成可访问页面：${level.id}`);
  } else {
    const [body] = select(document(path.join(dir, "index.html")), "body");
    assert.equal(attr(body, "data-level"), level.id);
    assert.equal(attr(body, "data-version"), level.version);
    for (const file of ["app.js", "worker.js", "sim.js", "sval.min.js", "sval.LICENSE.txt"]) {
      assert.ok(existsSync(path.join(dir, file)), `缺少关卡运行资源：${level.id}/${file}`);
    }
    for (const file of ["reference.js", "tests"]) {
      assert.ok(!existsSync(path.join(dir, file)), `本地参考代码与测试不应复制到站点：${level.id}/${file}`);
    }
  }
}
const gameDir = path.join(output, "games");
const gameSource = path.join(root, "public", "games");
const gameFiles = dir => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile()).map(entry => path.relative(dir, path.join(entry.parentPath, entry.name))).sort();
const publishedGameFiles = gameFiles(gameDir);
assert.deepEqual(publishedGameFiles, gameFiles(gameSource), "静态游戏目录必须完整发布，不得混入额外文件");
for (const name of publishedGameFiles) {
  const bytes = readFileSync(path.join(gameDir, name));
  assert.ok(bytes.equals(readFileSync(path.join(gameSource, name))), `静态游戏文件未原样复制：${name}`);
  if (/\.(?:html|js|css|json|txt|svg)$/.test(name)) {
    assert.ok(bytes.toString().split(/\r?\n/).every(line => Buffer.byteLength(line) < 2097152),
      `静态游戏文本行必须能被强制安全扫描器完整读取：${name}`);
  }
}
for (const name of ["view.js", "traces.js", "ridge/descent.json", "ridge/whiteout.json", "ridge/three-LICENSE.txt",
  "harbour/credits.txt", "harbour/media/light.png", "harbour/media/ambience.mp3"]) {
  assert.ok(publishedGameFiles.includes(name), `五境缺少必要文件：${name}`);
}
const gameRelease = JSON.parse(readFileSync(path.join(gameDir, "release.json"), "utf8"));
assert.equal(gameRelease.version, "v24");
assert.deepEqual(gameRelease.playableChapters, [1, 2, 3], "前三关开放");
assert.deepEqual(gameRelease.developmentChapters, [4, 5], "后两关开发中");
for (const [name, metadata] of Object.entries(gameRelease.files)) {
  const bytes = readFileSync(path.join(gameDir, name));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), metadata.publishedSHA256,
    `发布副本内容不一致：${name}`);
  assert.ok(bytes.toString().split(/\r?\n/).every(line => Buffer.byteLength(line) < 2097152),
    `内嵌素材代码行必须能被强制安全扫描器完整读取：${name}`);
  assert.ok(!/file:\/\/|\/Users\/|v16-preview\.html/.test(bytes.toString()),
    `不能发布本机路径或旧小样导航：${name}`);
}
const gameAssetNames = Object.keys(gameRelease.assets);
assert.ok(!gameAssetNames.some(name => /36d57f0d4019159b831dd47f|432cffcaade9bce7b8393fa9/.test(name)),
  "第二关不能发布已删除的两张章鱼图片");
assert.deepEqual(readdirSync(path.join(gameDir, "assets")).sort(),
  gameAssetNames.map(name => path.basename(name)).sort(), "发布清单必须覆盖全部静态素材，且不能留下多余文件");
for (const [name, metadata] of Object.entries(gameRelease.assets)) {
  const bytes = readFileSync(path.join(gameDir, name));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), metadata.publishedSHA256,
    `发布素材内容不一致：${name}`);
}
assert.equal(gameRelease.assets[gameRelease.music.staticAsset].publishedSHA256, gameRelease.music.sha256,
  "两关必须继续使用原版原创音乐字节");
for (const page of ["index.html", "legacy-map.html", "audit-sea.html", "abyssal-sea.html", "lighthouse.html", "echo-theater.html"]) {
  const html = readFileSync(path.join(gameDir, page), "utf8");
  assert.ok(Buffer.byteLength(html) < 65000, `游戏入口 HTML 必须保持轻量：${page}`);
  assert.ok(!/data:(image|audio)\//.test(html), `游戏图片和音频必须独立加载：${page}`);
}
assert.ok(Object.entries(gameRelease.assets).some(([name, metadata]) => {
  if (metadata.kind !== "runtime") return false;
  const runtime = readFileSync(path.join(gameDir, name), "utf8");
  return runtime.includes("SPDX-License-Identifier: MIT") && runtime.includes('three.js authors');
}), "Three.js 0.180.0 运行时及其 MIT 标识必须保留");
const gameRuntime = Object.entries(gameRelease.assets)
  .filter(([, metadata]) => metadata.kind === "runtime")
  .map(([name]) => readFileSync(path.join(gameDir, name), "utf8")).join("\n");
assert.ok(!/"(backdrop|kelpBackdrop|fish|turtle)":\s*"/.test(gameRuntime),
  "第二关不能恢复已停用的背景、小鱼和海龟位图");
assert.equal(gameRelease.runtime.renderer,'native WebGPU');
assert.equal(gameRelease.runtime.three,'0.180.0');
assert.ok(gameRuntime.includes('requestAdapter') && gameRuntime.includes('createRenderPipeline') && gameRuntime.includes('onSubmittedWorkDone'),
  '原生第二关必须创建真实 WebGPU 管线并等待首次 GPU 绘制完成');
assert.ok(gameRuntime.includes("const CRITICAL_ASSETS=['hero','reef','floor','slab','pod']") &&
  gameRuntime.includes("Promise.allSettled(DEFERRED_ASSETS"),
  "第一关必须只等待五项首屏素材，其余图片在后台完成");
assert.ok(gameRuntime.includes("setTimeout(()=>{status.hidden=true;document.documentElement.classList.remove('map-loading')"),
  "地图入口不能依赖图片完成或前台 requestAnimationFrame 才能交互");
assert.ok(gameRelease.changes.some(line => line.startsWith("v21:") &&
  line.includes("second chapter WebGL initializes only when selected")),
  "发布清单必须保留 v21 第二关按需初始化记录");
assert.ok(gameRelease.changes.some(line => line.startsWith("v22:") &&
  line.includes("before 开始探索") &&
  line.includes("fixed light-slot pool")),
  "v22 发布清单必须记录开始前预热和固定光源槽位");
assert.deepEqual(gameRelease.secondChapter.targets,{pearl:20,shell:12});
assert.deepEqual(gameRelease.secondChapter.landmarks,['castle','lighthouse','wreck']);
assert.ok(gameRuntime.includes('hostSuspended') && gameRuntime.includes('loopie-sea'),
  '离开第二关应暂停其更新和绘制，保留独立子层状态');
const mapPage = readFileSync(path.join(gameDir, "legacy-map.html"), "utf8");
assert.ok(gameRuntime.includes("legacy-map.html?embed=1"), "旧版游戏宿主必须继续加载旧版地图，而不是新版选关页");
assert.ok(mapPage.includes('id="githubRepo" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener"') &&
  mapPage.includes('id="mobileGithubRepo" href="https://github.com/aliyun/ai-agent-handbook" target="_blank" rel="noopener"') &&
  !mapPage.includes("返回手册"),
  "地图右上角和手机提示栏必须链接到 GitHub 仓库并在新标签页打开");
const seaPage = readFileSync(path.join(gameDir, "audit-sea.html"), "utf8");
assert.ok(gameRelease.changes.some(line=>line.startsWith('v23:')&&line.includes('third chapter')));
assert.ok(gameRelease.changes.at(-1).startsWith('v24:')&&gameRelease.changes.at(-1).includes('WebGPU'),'记录原生第二关替换');
assert.ok(seaPage.includes('id="thirdLayer"') && gameRuntime.includes("echo-theater.html?host=1") &&
  gameRuntime.includes("loopie-third"), "第三关必须由共享宿主作为独立图层加载，以保留地图和前两关进度");
const oceanPage = readFileSync(path.join(gameDir, "echo-theater.html"), "utf8");
assert.ok(oceanPage.includes('location.replace("audit-sea.html?level=2")') && oceanPage.includes("window.__OCEAN_ASSETS="),
  "第三关直接访问应进入共享宿主，素材以独立文件加载");
const oceanAssets = JSON.parse(oceanPage.match(/window\.__OCEAN_ASSETS=(\{[^<]+\});/)[1]);
assert.equal(Object.keys(oceanAssets).length, 16, "第三关需要背景、贝壳、轮船、Loopie 和 12 种生物共 16 张位图");
assert.equal(oceanAssets.loopie, "assets/4757b05faeef6963ef422b48.webp", "第三关必须复用未改动的官方 Loopie 图片");
for (const asset of Object.values(oceanAssets)) assert.ok(gameRelease.assets[asset]?.kind === "image", `第三关素材未登记：${asset}`);
assert.ok(!/plonky|multiplayer|双人/i.test(oceanPage + gameRuntime), "第三关只做单人模式");
const nativePage=readFileSync(path.join(gameDir,'abyssal-sea.html'),'utf8');
assert.ok(nativePage.includes('id="p"')&&nativePage.includes('id="b"')&&nativePage.includes('id="s"'),'原生第二关保留实际 GPU/世界准备进度');
assert.ok(nativePage.includes('id="menu-map"')&&seaPage.includes('id="mapBtn"'),'不支持 WebGPU 仍可返回地图');
assert.ok(gameRelease.assets[gameRelease.runtime.nativeNotice]?.kind==='license','上游和 Three MIT 许可独立发布');
assert.ok(!gameRuntime.includes("pilotIdle") && !gameRuntime.includes("pilotHi5"),
  "第二关运行时不能保留已删除的章鱼图片引用");
assert.ok(!readFileSync(path.join(gameDir, "lighthouse.html"), "utf8").includes('data-action="run"'),
  "第一关移动端不能显示奔跑按钮，桌面键盘奔跑仍由运行时保留");
assert.ok(!existsSync(path.join(output, ".local")), "本地数据不能发布到静态站点");
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exit(1);
}
console.log(
  `Built site checked: all ${checkedPages.length} pages, local links, fragment targets and assets resolve under ${base}.`,
);
