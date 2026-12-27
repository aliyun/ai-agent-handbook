import { parse as parse5 } from "parse5";
import { adapter } from "parse5-htmlparser2-tree-adapter";
import { DomUtils, parseDocument } from "htmlparser2";
import { selectAll } from "css-select";

const { textContent } = DomUtils;

const xmlDocuments = new WeakSet();

export function parseHtml(html) {
  return parse5(html, { treeAdapter: adapter });
}

export function parseXml(xml) {
  const document = parseDocument(xml, { xmlMode: true });
  xmlDocuments.add(document);
  return document;
}

export function select(root, selector) {
  if (!root) return [];
  let document = root;
  while (document.parent) document = document.parent;
  return selectAll(selector, root, { xmlMode: xmlDocuments.has(document) });
}

export function attr(node, name) {
  const attributes = node?.attribs;
  return attributes && Object.hasOwn(attributes, name) ? attributes[name] : undefined;
}

export function text(node, skipClasses) {
  if (!node) return "";
  if (!skipClasses?.length) return textContent(node);
  const skipped = new Set(skipClasses);
  function visit(child) {
    const classes = attr(child, "class");
    if (classes?.split(/[\t\n\f\r ]+/).some(name => skipped.has(name))) return "";
    return child.children ? child.children.map(visit).join("") : textContent(child);
  }
  return node.children ? node.children.map(visit).join("") : textContent(node);
}
