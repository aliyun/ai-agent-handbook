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
assert.equal(Object.keys(answers).length, primaryIds.size, "Every primary question needs a full answer");
const resourceIds = new Set();
const registeredExamples = [];
for (const [id, answer] of Object.entries(answers)) {
  assert.ok(primaryIds.has(id), `${id}: registered answer must be a primary catalog entry`);
  assert.match(answer.slug, new RegExp(`^${id.toLowerCase()}-[a-z0-9-]+$`));
  assert.ok(hrefs.has(`/problems/${answer.slug}.html`), `${id}: no public answer route`);
  assert.ok(hrefs.has(`/en/problems/${answer.slug}.html`), `${id}: no English landing route`);
  const content = readSource(`problems/${answer.slug}.md`);
  const landing = readSource(`en/problems/${answer.slug}.md`);
  assert.match(landing, /^---\r?\nsearch: false\r?\n---\r?\n/, `${id}: English landing must be excluded from search`);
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
