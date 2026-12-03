// Run with Node 22.18+ or 24: node scripts/verify-solution-layout.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { load } from "cheerio";
import { solutionSections } from "../src/lib/solution-layout.ts";
import { imageHtml } from "../src/lib/image-urls.mjs";

const read = name => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), "utf8"));
const pages = read("legacy");
const presentation = read("source-presentation");
const slugs = ["industrial-automation-service-providers", "pcc-and-mcc-panel", "highway-electrical-automation-service-providers", "solar-solution-providers", "field-instruments"];
const normalized = value => value.replace(/\s+/g, " ").trim();
const textNodes = $ => {
  const values = [];
  const walk = node => {
    if (node.type === "text" && normalized(node.data)) values.push(normalized(node.data));
    for (const child of node.children || []) walk(child);
  };
  walk($.root()[0]);
  return values.sort();
};
const elements = ($, selector, attrs) => $(selector).toArray().map(node => attrs.map(attr => $(node).attr(attr) || "")).sort();
const headings = $ => $("h1,h2,h3,h4,h5,h6").toArray().map(node => [node.tagName, normalized($(node).text())]);

for (const slug of slugs) {
  const page = pages.find(page => page.slug === slug);
  const source = presentation[slug];
  const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const retained = (source?.images || []).filter(image => !image.unavailable).map(image => `<img src="${escape(image.src)}" alt="${escape(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">`).join("\n");
  const html = imageHtml(retained + (source?.subtitle ? `<p>${escape(source.subtitle)}</p>` : "") + page.html);
  const sections = solutionSections(html, slug);
  const before = load(html, null, false);
  const after = load(sections.map(section => section.media + section.html).join(""), null, false);
  assert.deepEqual(textNodes(after), textNodes(before), `${slug}: all original text, including repetition`);
  assert.deepEqual(headings(after), headings(before), `${slug}: original heading levels and order`);
  assert.deepEqual(elements(after, "a", ["href", "target", "rel"]), elements(before, "a", ["href", "target", "rel"]), `${slug}: link attributes`);
  assert.deepEqual(elements(after, "img", ["src", "alt", "width", "height", "loading"]), elements(before, "img", ["src", "alt", "width", "height", "loading"]), `${slug}: image attributes`);
  assert.equal(after("li").length, before("li").length, `${slug}: every specification and list item`);
  after(".solution-spec").each((_, node) => assert.ok(after(node).find("p,ul,ol,table").length, `${slug}: technical cards contain supporting information`));
  if (slug === "field-instruments") {
    assert.match(sections.find(section => section.title === "Siemens Field Instruments").media, /simens-field/);
    assert.match(sections.find(section => section.title === "ABB Field Instruments").media, /ABB%20FIELD/);
  }
  if (slug === "solar-solution-providers" || slug === "industrial-automation-service-providers") assert.equal(after(".solution-question").length, 5, `${slug}: five accessible FAQ disclosures`);
  console.log(`PASS ${slug}: content, heading hierarchy, links, images and specifications`);
}
