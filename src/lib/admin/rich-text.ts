import "server-only";
import { load } from "cheerio";
import sanitizeHtml from "sanitize-html";

export const richMetadataFields = new Set(["meta_description", "og_description"]);

const colorPatterns = [
  /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i,
  /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i,
];

export function cleanMarkup(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "figure", "figcaption", "picture", "source",
      "details", "summary", "mark", "u", "s", "sub", "sup", "iframe", "label", "input"],
    allowedAttributes: {
      "*": ["class", "id", "dir", "lang"],
      a: ["href", "title", "target", "rel"], img: ["src", "alt", "width", "height", "loading", "style"],
      source: ["srcset", "media", "type"], th: ["colspan", "rowspan", "scope", "colwidth"], td: ["colspan", "rowspan", "colwidth"],
      ol: ["start"], ul: ["data-type"], li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"], iframe: ["src", "width", "height", "title", "allowfullscreen", "loading", "referrerpolicy"],
      details: ["open"], span: ["style"], p: ["style"], mark: ["style", "data-color"],
      h1: ["style"], h2: ["style"], h3: ["style"], h4: ["style"], h5: ["style"], h6: ["style"],
      table: ["style"], col: ["style"], div: ["data-youtube-video", "data-page-break"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|center|right|justify)$/i],
        "margin-left": [/^(?:0|24|48|72|96|120|144)px$/],
        color: colorPatterns,
        "background-color": colorPatterns,
        "font-family": [/^(?:Arial|Georgia|Verdana|Tahoma|(?:["']?Times New Roman["']?)|(?:["']?Courier New["']?))$/i],
        "font-size": [/^(?:12|14|16|18|20|24|30|36|48)px$/],
        "line-height": [/^(?:1|1\.25|1\.5|1\.75|2)$/],
        width: [/^\d+(?:\.\d+)?(?:px|%)$/],
        "min-width": [/^\d+(?:\.\d+)?px$/],
      },
    },
    allowedIframeHostnames: ["www.youtube-nocookie.com"],
    allowIframeRelativeUrls: false,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      a: (_tagName, attributes) => ({ tagName: "a", attribs: { ...attributes, ...(attributes.target === "_blank" ? { rel: "noopener noreferrer" } : {}) } }),
      iframe: (_tagName, attributes) => ({
        tagName: "iframe",
        attribs: { ...attributes, title: attributes.title || "YouTube video", loading: "lazy", referrerpolicy: "no-referrer" },
      }),
      input: (_tagName, attributes) => ({
        tagName: "input",
        attribs: { type: "checkbox", disabled: "", ...(attributes.checked !== undefined ? { checked: "" } : {}) },
      }),
    },
    exclusiveFilter: frame => (frame.tag === "input" && frame.attribs.type !== "checkbox") || (frame.tag === "iframe" && !frame.attribs.src),
  });
}

export function textForEditor(text: string, html?: string) {
  if (html !== undefined) return html;
  if (!text) return "";
  return "<p>" + text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replace(/\r\n?|\n/g, "<br>") + "</p>";
}

export function readEditorField(form: FormData, name: string, previous: string, previousHtml?: string) {
  const submitted = form.get(name);
  if (typeof submitted !== "string" || (previousHtml === undefined && submitted === previous) ||
    submitted.replace(/\r\n/g, "\n") === textForEditor(previous, previousHtml).replace(/\r\n/g, "\n")) return;
  const html = cleanMarkup(submitted.slice(0, 100_000));
  const $ = load(html, null, false);
  $("br").replaceWith(" ");
  $("p,h1,h2,h3,h4,h5,h6,li,td,th,pre,blockquote").after(" ");
  return { html, text: $.root().text().replace(/\s+/g, " ").trim() };
}
