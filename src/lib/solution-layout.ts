import { load } from "cheerio";

// Only presentation wrappers change. Source text, heading levels, links and
// image attributes are preserved. The parser may normalize HTML serialization.
export function solutionSections(html: string, slug: string) {
  const $ = load(html, null, false);
  $("div").toArray().reverse().forEach(node => $(node).replaceWith($(node).contents()));
  const sections: { html: string; media: string; title: string; kind: string }[] = [];
  let current = { html: "", media: "", title: "", kind: "intro" };
  let pendingMedia = "";
  const push = () => {
    if (current.html.trim() || current.media.trim()) sections.push(current);
  };
  $.root().contents().each((_, node) => {
    const el = $(node);
    const tag = node.type === "tag" ? node.tagName : "";
    const title = el.text().trim();
    const boundary = (/^h[12]$/.test(tag) && !/^Key Families and Models/.test(title))
      || (slug === "pcc-and-mcc-panel" && /^h[34]$/.test(tag))
      || (slug === "field-instruments" && /^(ABB Field|Level Measurement)/.test(title) && /^h/.test(tag))
      || (slug === "solar-solution-providers" && tag === "h3" && /^(Partner with|Why Choose)/.test(title));
    // A first heading belongs with the source presentation images.
    if (boundary && current.title) {
      push();
      current = { html: "", media: "", title: "", kind: "editorial" };
    }
    if (boundary) {
      current.media += pendingMedia;
      pendingMedia = "";
      current.title = title;
      if (/Frequently Asked/i.test(title)) current.kind = "faq";
      else if (/Benefits|We Offer|Project Process|Key Services|Uses of|Key Highlights/i.test(title)) current.kind = "features";
      else if (/Why Choose|What Defines|Choose the Right|Sustainable|Conclusion|Partner with/i.test(title)) current.kind = "statement";
    }
    if (tag === "img" && slug === "field-instruments" && /simens-field|ABB(?:%20| )FIELD/i.test(el.attr("src") || "")) pendingMedia += $.html(node);
    else if (tag === "img") current.media += $.html(node);
    else current.html += $.html(node);
  });
  current.media += pendingMedia;
  push();
  return sections.map(section => {
    const doc = load(section.html, null, false);
    const nodes = doc.root().contents().toArray();
    // Keep each existing subheading with its own descriptions/specifications.
    const mainHeading = nodes.find(node => node.type === "tag" && /^h[1-6]$/.test(node.tagName));
    const firstSub = nodes.findIndex((node, index) => {
      if (node === mainHeading || node.type !== "tag" || !/^h[3-6]$/.test(node.tagName)) return false;
      const next = nodes.slice(index + 1).find(sibling => sibling.type === "tag");
      // A category heading immediately followed by model headings stays above
      // the grid; it should not become a card with no supporting content.
      return !next || next.type !== "tag" || !/^h[1-6]$/.test(next.tagName);
    });
    if (section.kind === "faq" && firstSub > 0) {
      let result = nodes.slice(0, firstSub).map(node => doc.html(node)).join("");
      let opened = false;
      for (const node of nodes.slice(firstSub)) {
        if (node.type === "tag" && /^h3$/.test(node.tagName)) {
          if (opened) result += "</details>";
          result += '<details class="solution-question"><summary>' + doc.html(node) + "</summary>";
          opened = true;
        } else result += doc.html(node);
      }
      section.html = result + (opened ? "</details>" : "");
    }
    if (firstSub > 0 && section.kind !== "faq") {
      let result = nodes.slice(0, firstSub).map(node => doc.html(node)).join("");
      result += '<div class="solution-subgrid">';
      let opened = false;
      for (const node of nodes.slice(firstSub)) {
        if (node.type === "tag" && /^h[3-6]$/.test(node.tagName)) {
          if (opened) result += "</div>";
          result += '<div class="solution-spec">';
          opened = true;
        }
        result += doc.html(node);
      }
      if (opened) result += "</div>";
      section.html = result + "</div>";
    }
    // The source solar application list uses paragraphs rather than list items.
    // Wrap each contiguous run without altering those paragraphs or their text.
    const result = load(section.html, null, false);
    let applicationRun: ReturnType<typeof result>[] = [];
    const wrapApplications = () => {
      if (applicationRun.length) {
        applicationRun[0].before('<div class="solution-application-list"></div>');
        const wrapper = applicationRun[0].prev();
        applicationRun.forEach(item => wrapper.append(item));
        applicationRun = [];
      }
    };
    result.root().children().each((_, node) => {
      const element = result(node);
      if (node.tagName === "p" && /^●/.test(element.text().trim())) applicationRun.push(element);
      else wrapApplications();
    });
    wrapApplications();
    section.html = result.html();
    return section;
  });
}
