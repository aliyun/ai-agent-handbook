import assert from "node:assert/strict";
import { readdirSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import MarkdownIt from "markdown-it";
import {
  pages,
  parts,
  root,
  bySource,
  readSource,
  resolveBookLink,
  publicBookData,
  problemReadingOrder,
  englishProblemReadingOrder,
  englishReadingOrder,
} from "../.vitepress/book.mjs";
import { levels } from "../challenges/levels.mjs";
import { answers } from "../problems/answers.mjs";

const errors = [];
const md = new MarkdownIt();
const hrefs = new Set([
  ...pages.map((p) => p.href),
  "/challenges/",
  ...levels.filter(level => level.status === "available").map(level => `/challenges/${level.id}/`),
]);
const catalog = JSON.parse(readFileSync(path.join(root, "problems/catalog.json"), "utf8"));
const topics = new Set(catalog.topics.map(({ name }) => name));
const primaryIds = new Set(catalog.questions.map(({ id }) => id));
const aliasIds = new Set();
const seenSources = new Set();
assert.equal(topics.size, catalog.topics.length, "Catalog topics must be unique");
assert.equal(primaryIds.size, catalog.questions.length, "Catalog question IDs must be unique");
for (const { id, title, topic, first, test, chapterHref, refs, alias } of catalog.questions) {
  assert.match(id, /^Q\d{2}$/);
  assert.ok(topics.has(topic), `${id}: unknown topic ${topic}`);
  assert.ok([title, first, test].every(text => typeof text === "string" && text.trim()), `${id}: missing triage guidance`);
  if (chapterHref) assert.ok(hrefs.has(chapterHref), `${id}: unknown chapter ${chapterHref}`);
  for (const entry of alias) {
    assert.match(entry.id, /^Q\d{2}$/);
    assert.ok(!primaryIds.has(entry.id) && !aliasIds.has(entry.id), `Duplicate catalog alias: ${entry.id}`);
    assert.ok(entry.title.trim() && entry.test.trim(), `${entry.id}: legacy symptom and check are required`);
    aliasIds.add(entry.id);
  }
  assert.equal(new Set(refs.map(({ key }) => key)).size, refs.length, `${id}: duplicate source references`);
  for (const { key, rel } of refs) {
    assert.ok(Object.hasOwn(catalog.sources, key) && rel.trim(), `${id}: invalid source reference ${key}`);
    seenSources.add(key);
  }
}
for (const id of catalog.order) assert.ok(primaryIds.has(`Q${id}`), `Unknown featured question Q${id}`);
assert.equal(new Set(catalog.order).size, catalog.order.length, "Featured questions must be unique");
const sourceUrls = new Set();
for (const [key, source] of Object.entries(catalog.sources)) {
  const url = new URL(source.url);
  assert.equal(url.protocol, "https:", `${key}: only HTTPS sources are permitted`);
  assert.ok(!url.username && !url.password, `${key}: source URL must not contain credentials`);
  assert.ok(seenSources.has(key) && source.channel.trim() && source.project.trim() && source.label.trim(), `${key}: unused or unlabeled source`);
  assert.ok(!sourceUrls.has(url.href), `${key}: duplicate source URL`);
  sourceUrls.add(url.href);
}
const han = /\p{Script=Han}/u;
const placeholder = /\b(?:not yet translated|translation (?:pending|not yet available|coming soon|in progress)|(?:currently )?available in Chinese only|not included in the released English edition|lorem ipsum)\b/i;
const placeholderLine = /^(?:\s|[*_>\-])*(?:TODO|TBD|coming soon)(?:\s|[*_:.!?\-])*$/im;
function englishText(value, context) {
  assert.ok(typeof value === "string" && /[a-z]/i.test(value), `${context}: missing English text`);
  assert.doesNotMatch(value, han, `${context}: untranslated text`);
  assert.doesNotMatch(value, placeholder, `${context}: placeholder text`);
  assert.doesNotMatch(value, placeholderLine, `${context}: placeholder text`);
}
function exactKeys(value, expected, context) {
  assert.ok(value && typeof value === "object" && !Array.isArray(value), `${context}: expected an object`);
  assert.deepEqual(Object.keys(value).sort(), [...expected].sort(), `${context}: missing or unexpected keys`);
}
function englishMap(value, keys, context) {
  exactKeys(value, keys, context);
  for (const [key, text] of Object.entries(value)) englishText(text, `${context}.${key}`);
}
const englishCatalog = JSON.parse(readSource("problems/catalog-en.json"));
exactKeys(englishCatalog, ["topics", "channels", "questions", "sources", "labels"], "English catalog");
englishMap(englishCatalog.topics, topics, "English topics");
const channels = new Set(Object.values(catalog.sources).map(source => source.channel));
const translatedChannels = new Set([...channels].filter(channel => han.test(channel)));
for (const channel of Object.keys(englishCatalog.channels ?? {})) {
  assert.ok(channels.has(channel) && englishCatalog.channels[channel] !== channel, `Invalid English channel override: ${channel}`);
  translatedChannels.add(channel);
}
englishMap(englishCatalog.channels, translatedChannels, "English channels");
exactKeys(englishCatalog.questions, primaryIds, "English questions");
const labelValues = new Set();
for (const { id, alias, refs } of catalog.questions) {
  const translated = englishCatalog.questions[id];
  exactKeys(translated, ["first", "test", "terms", "alias"], `English catalog ${id}`);
  for (const field of ["first", "test", "terms"]) englishText(translated[field], `${id}.${field}`);
  assert.ok(Array.isArray(translated.alias), `${id}: English aliases must be an array`);
  assert.deepEqual(translated.alias.map(entry => entry?.id).sort(), alias.map(entry => entry.id).sort(), `${id}: English alias ID coverage`);
  for (const entry of translated.alias) {
    exactKeys(entry, ["id", "title", "test"], `English alias ${entry.id}`);
    englishText(entry.title, `${entry.id}.title`);
    englishText(entry.test, `${entry.id}.test`);
  }
  for (const { rel } of refs) if (han.test(rel)) labelValues.add(rel);
}
const translatedSourceFields = new Map();
for (const [key, source] of Object.entries(catalog.sources)) {
  const fields = ["label", "note", "scope", "project", "checked"].filter(field => han.test(source[field] ?? ""));
  if (fields.length) translatedSourceFields.set(key, fields);
  for (const field of ["kind", "origin", "verification"])
    if (han.test(source[field] ?? "")) labelValues.add(source[field]);
}
exactKeys(englishCatalog.sources, translatedSourceFields.keys(), "English sources");
for (const [key, fields] of translatedSourceFields)
  englishMap(englishCatalog.sources[key], fields, `English source ${key}`);
englishMap(englishCatalog.labels, labelValues, "English labels");

assert.equal(Object.keys(answers).length, primaryIds.size, "Every primary question needs a full answer");
assert.deepEqual(problemReadingOrder.map(page => page.problemId).sort(), [...primaryIds].sort(), "Chinese problem reading order coverage");
assert.deepEqual(englishProblemReadingOrder.map(page => page.problemId), problemReadingOrder.map(page => page.problemId), "English problem reading order must pair with the Chinese order");
const chineseProblems = new Map(problemReadingOrder.map(page => [page.problemId, page]));
const englishProblems = new Map(englishProblemReadingOrder.map(page => [page.problemId, page]));
const pagesByHref = new Map(pages.map(page => [page.href, page]));
const translatedChapters = new Map(englishReadingOrder.filter(page =>
  page.chapter != null && !page.translationPending && page.href === "/en" + page.originalHref,
).map(page => [page.href, page]));
const problemMarkdown = new MarkdownIt({ html: true });
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const normalize = value => value.replace(/\s+/g, " ").trim();

function checkProblemPair(original, translated, route, id) {
  assert.equal(original?.source, `${route}.md`, `${id}: Chinese source`);
  assert.equal(original.route, route, `${id}: Chinese route`);
  assert.equal(original.href, `/${route === "problems/index" ? "problems/" : route + ".html"}`, `${id}: Chinese public URL`);
  assert.equal(translated?.source, `en/${original.source}`, `${id}: English source`);
  assert.equal(translated.route, `en/${original.route}`, `${id}: English route`);
  assert.equal(translated.href, `/en${original.href}`, `${id}: English public URL`);
  assert.ok(bySource.get(original.source) === original && bySource.get(translated.source) === translated, `${id}: problem pair must appear in public pages`);
  assert.equal(translated.locale, "en", `${id}: English locale`);
  assert.equal(translated.originalSource, original.source, `${id}: originalSource`);
  assert.equal(translated.originalHref, original.href, `${id}: originalHref`);
  assert.ok(!translated.translationPending, `${id}: English translation must be published`);
  englishText(translated.title, `${id}: English page title`);
  assert.notEqual(translated.title, original.title, `${id}: title must be translated`);
}

function englishBody(content, context) {
  const meta = content.match(frontmatter)?.[1] ?? "";
  assert.doesNotMatch(meta, /^\s*(?:search|sitemap):\s*false\b/im, `${context}: English translation must be discoverable`);
  const body = content.replace(frontmatter, "");
  assert.doesNotMatch(body, placeholder, `${context}: old landing or placeholder text`);
  return body;
}

function problemStructure(body, page) {
  const sections = [{ text: [] }];
  const includes = [], commands = [], checklists = [], tables = [], destinations = new Set();
  const tokens = problemMarkdown.parse(body, {});
  for (const [index, token] of tokens.entries()) {
    if (token.type === "heading_open") {
      const heading = tokens[index + 1].content;
      const anchor = heading.match(/\s+\{#([^}]+)\}\s*$/)?.[1];
      sections.push({ level: token.tag, heading, anchor, text: [] });
    }
    if (token.type === "table_open") tables.push(0);
    if (token.type === "tr_open") tables[tables.length - 1]++;
    if (token.type === "fence") {
      const lines = token.content.split(/\r?\n/);
      if (/^(?:sh|bash|shell)(?:\W|$)/.test(token.info.trim()))
        commands.push(...lines.map(line => line.trim()).filter(line => line && !line.startsWith("#")));
      const items = lines.filter(line => /^\s*[-*+] \[[ xX]\] \S/.test(line));
      if (items.length) checklists.push(items);
    }
    if (token.type !== "inline") continue;
    const include = token.content.match(/^\s*<<<\s+(\S+)\s*$/);
    if (include) {
      includes.push(include[1]);
      continue;
    }
    if (tokens[index - 1]?.type !== "heading_open") {
      const prose = token.children.filter(child => child.type === "text" || child.type === "softbreak")
        .map(child => child.type === "softbreak" ? "\n" : child.content).join("");
      sections.at(-1).text.push(prose);
    }
    for (const child of token.children) {
      const raw = child.type === "link_open" ? child.attrGet("href") : child.type === "image" ? child.attrGet("src") : null;
      if (!raw) continue;
      const dest = resolveBookLink(raw, page.source);
      const pathname = dest.split(/[?#]/, 1)[0];
      // Source Markdown may use either Problems locale. The build check verifies
      // the Markdown rewrite actually sends English readers to the English route.
      const chapter = translatedChapters.get(pathname);
      const hash = dest.indexOf("#");
      const safeChapter = chapter && (hash < 0 || chapter.headers?.some(heading =>
        heading.slug === decodeURIComponent(dest.slice(hash + 1)),
      ));
      const canonical = pathname.startsWith("/en/problems/") ? pagesByHref.get(pathname)?.originalHref :
        safeChapter ? chapter.originalHref : undefined;
      destinations.add((canonical ?? pathname) + dest.slice(pathname.length));
    }
  }
  return { sections, includes, commands, checklists, tables, destinations: [...destinations].sort() };
}

function checkAnswerTranslation(id, original, translated, chinese, english) {
  const cn = problemStructure(chinese.replace(frontmatter, ""), original);
  const en = problemStructure(englishBody(english, id), translated);
  const shape = ({ level, anchor }) => [level, anchor];
  assert.deepEqual(en.sections.map(shape), cn.sections.map(shape), `${id}: heading levels or explicit anchors differ`);
  assert.deepEqual(en.tables, cn.tables, `${id}: table row counts differ`);
  assert.deepEqual(en.includes, cn.includes, `${id}: code include paths, regions or options differ`);
  assert.deepEqual(en.commands, cn.commands, `${id}: shell commands differ`);
  assert.deepEqual(en.checklists.map(items => items.length), cn.checklists.map(items => items.length), `${id}: checklist lengths differ`);
  for (const items of en.checklists) for (const item of items) englishText(item, `${id}: checklist item`);
  assert.deepEqual(en.destinations, cn.destinations, `${id}: link or image destinations differ`);
  assert.deepEqual(cn.sections.filter(section => section.level === "h1").map(section => normalize(section.heading)), [original.title], `${id}: Chinese H1 must supply the paired title`);
  assert.deepEqual(en.sections.filter(section => section.level === "h1").map(section => normalize(section.heading)), [translated.title], `${id}: English H1 must supply the paired title`);
  for (const [i, section] of en.sections.entries()) {
    const context = `${id}: ${section.heading ?? "opening section"}`;
    if (section.heading) englishText(section.heading, context);
    const prose = section.text.join("\n");
    assert.doesNotMatch(prose, placeholderLine, `${context}: placeholder prose`);
    // Short quoted examples can contain Han. Catch copied Chinese sentences and
    // empty/abbreviated sections without requiring matching paragraph breaks.
    assert.doesNotMatch(prose, /\p{Script=Han}{8,}/u, `${context}: untranslated prose`);
    const chineseCharacters = cn.sections[i].text.join("\n").match(/\p{Script=Han}/gu)?.length ?? 0;
    const englishWords = prose.match(/[a-z]+/gi)?.length ?? 0;
    assert.ok(englishWords >= Math.ceil(chineseCharacters / 10), `${context}: missing or substantially shortened English prose`);
  }
}

const resourceIds = new Set();
const registeredExamples = [];
for (const [id, answer] of Object.entries(answers)) {
  assert.ok(primaryIds.has(id), `${id}: registered answer must be a primary catalog entry`);
  assert.match(answer.slug, new RegExp(`^${id.toLowerCase()}-[a-z0-9-]+$`));
  const original = chineseProblems.get(id);
  const translated = englishProblems.get(id);
  checkProblemPair(original, translated, `problems/${answer.slug}`, id);
  const content = readSource(original.source);
  const english = readSource(translated.source);
  try {
    checkAnswerTranslation(id, original, translated, content, english);
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error;
    errors.push(error.message);
  }
  for (const anchor of [answer.test, answer.checklist, answer.labAnchor].filter(Boolean)) {
    assert.ok(content.split(/\r?\n/).some(line => /^#{2,6} /.test(line) && line.endsWith(`{#${anchor}}`)), `${id}: missing resource heading #${anchor}`);
  }
  for (const key of [answer.test, answer.checklist].filter(Boolean)) {
    assert.ok(!resourceIds.has(key), id + ": duplicate resource ID " + key);
    resourceIds.add(key);
  }
  if (answer.test) {
    const file = "problems/examples/" + id.toLowerCase() + "-" + answer.test + ".test.mjs";
    assert.ok(existsSync(path.join(root, file)), id + ": missing regression example");
    assert.ok(content.includes("node --test " + file), id + ": missing test command");
    registeredExamples.push(path.basename(file));
  }
  if (answer.challenge) {
    assert.ok(!answer.labAnchor && hrefs.has("/challenges/" + answer.challenge + "/"), id + ": invalid lab");
  }
}
const problemIndex = pagesByHref.get("/problems/");
const englishProblemIndex = pagesByHref.get("/en/problems/");
checkProblemPair(problemIndex, englishProblemIndex, "problems/index", "Problems index");
const englishIndexBody = englishBody(readSource(englishProblemIndex.source), "Problems index");
const indexHeading = problemStructure(englishIndexBody, englishProblemIndex).sections.filter(section => section.level === "h1");
assert.equal(indexHeading.length, 1, "Problems index: expected one English H1");
assert.equal(indexHeading[0].anchor, "catalog-title", "Problems index: missing shared title anchor");
englishText(indexHeading[0].heading, "Problems index H1");
const expectedEnglishSources = [englishProblemIndex, ...englishProblemReadingOrder].map(page => page.source).sort();
assert.deepEqual(pages.filter(page => page.href.startsWith("/en/problems/")).map(page => page.source).sort(),
  expectedEnglishSources, "English Problems public pages must cover exactly the index and registered answers");
assert.deepEqual(readdirSync(path.join(root, "en/problems")).filter(file => file.endsWith(".md")).map(file => `en/problems/${file}`).sort(),
  expectedEnglishSources, "Every English Problems Markdown file must be registered");
assert.deepEqual(readdirSync(path.join(root, "problems/examples")).filter(file => file.endsWith(".test.mjs")).sort(),
  registeredExamples.sort(), "Every problem regression file must be registered exactly once");
assert.deepEqual(Object.values(answers).map(answer => answer.challenge).filter(Boolean).sort(),
  levels.filter(level => level.status === "available").map(level => level.id).sort(), "All standalone labs must have one problem entry");
for (const part of parts) {
  for (const chapter of part.pages.filter(p => typeof p.chapter === "number")) {
    const source = chapter.sourceDirectory || chapter.source;
    assert.match(path.basename(source), /^第 \d{2} 章　/, `Chapter names must use two digits and consistent spacing: ${source}`);
  }
}
assert.equal(
  new Set(pages.map((p) => p.route)).size,
  pages.length,
  "Public routes must be unique",
);
assert.equal(
  bySource.size,
  pages.length,
  "Every source has exactly one public route",
);
function checkDirectory(directory) {
  for (const entry of readdirSync(path.join(root, directory), {
    withFileTypes: true,
  })) {
    const source = `${directory}/${entry.name}`;
    if (entry.isDirectory()) checkDirectory(source);
    else if (source.endsWith(".md") && !bySource.has(source))
      errors.push(`Missing from book navigation: ${source}`);
  }
}
for (const dir of ["00-preface", ...parts.map((p) => p.dir)])
  checkDirectory(dir);
let images = 0,
  diagrams = 0;
for (const page of pages) {
  if (page.source.startsWith("06-case-study/决策模型专题/")) {
    const h1 = readSource(page.source).match(/^#\s+(.+)$/m)?.[1].trim();
    assert.equal(path.basename(page.source, ".md"), h1, `Decision-model filename must match H1: ${page.source}`);
  }
  function visit(tokens) {
    for (const token of tokens) {
      if (token.type === "fence" && token.info.trim() === "mermaid") diagrams++;
      if (token.type === "image") images++;
      const attr =
        token.type === "image"
          ? "src"
          : token.type === "link_open"
            ? "href"
            : null;
      const original = attr && token.attrGet(attr);
      if (original && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(original)) {
        const target = resolveBookLink(original, page.source).split(/[?#]/)[0];
        if (!hrefs.has(target)) {
          const file = target.startsWith("/")
            ? path.join(root, decodeURIComponent(target))
            : path.resolve(
                root,
                path.dirname(page.source),
                decodeURIComponent(target),
              );
          const isPublicFile = target.startsWith("/") && existsSync(path.join(root, "public", decodeURIComponent(target)));
          if (!existsSync(file) && !isPublicFile)
            errors.push(`${page.source}: missing ${original}`);
          else if (attr === "href" && !target.startsWith("/assets/") && !isPublicFile)
            errors.push(
              `${page.source}: link has no public route: ${original}`,
            );
        }
      }
      if (token.children) visit(token.children);
    }
  }
  visit(md.parse(readSource(page.source), {}));
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
const book = publicBookData();
console.log(
  `Book checked: ${pages.length} pages, ${book.chapterCount} chapters, ${book.caseCount} cases, ${images} image references, ${diagrams} Mermaid diagrams.`,
);
