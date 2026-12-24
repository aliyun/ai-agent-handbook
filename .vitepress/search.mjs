import { load } from "cheerio";

// The verified English articles retain HTML and stable heading IDs. VitePress's
// default search splitter only recognizes headings with a hash-only anchor.
export function splitEnglishArticle(file, html) {
  const route = file.replaceAll("\\", "/");
  // Give the catalog one searchable landing result; its Vue-generated rows
  // are covered by the separately indexed answers.
  if (route.endsWith("/en/problems/index.md") && html.trim()) return [{
    titles: ["Engineering Problem Library"],
    text: "Browse agent engineering problems by symptom, question ID, project, or source. Find full answers, regression tests, and ways to verify a fix.",
  }];
  if (!route.includes("/en/") || !html.includes("translated-article")) return;
  const $ = load(html);
  const article = $(".translated-article");
  const sections = [];
  let current;
  let parents = [];
  function flush() {
    if (!current) return;
    sections.push({ ...current, text: current.text.join(" ").replace(/\s+/gu, " ").trim() });
  }
  function visit(node) {
    if (node.type === "text") {
      if (current && node.data.trim()) current.text.push(node.data);
      return;
    }
    if (["script", "style", "button", "svg"].includes(node.name) ||
        (node.attribs?.class || "").split(/\s+/).includes("header-anchor")) return;
    if (/^h[1-6]$/.test(node.name || "") && node.attribs?.id) {
      flush();
      const clone = $(node).clone();
      clone.find(".header-anchor").remove();
      const title = clone.text().replace(/\u200b/g, "").trim();
      const level = Number(node.name.slice(1));
      parents = parents.slice(0, level - 1);
      parents[level - 1] = title;
      current = { anchor: node.attribs.id, titles: parents.filter(Boolean), text: [] };
      return;
    }
    for (const child of node.children || []) visit(child);
  }
  for (const node of article.toArray()) visit(node);
  flush();
  return sections;
}
