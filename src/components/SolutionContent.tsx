import type { ReactNode } from "react";
import { solutionSections } from "@/lib/solution-layout";

export default function SolutionContent({ html, slug, title, beforeFaq }: {
  html: string;
  slug: string;
  title: string;
  beforeFaq?: ReactNode;
}) {
  const sections = solutionSections(html, slug).map(section =>
    (slug === "pcc-and-mcc-panel" && section.title === "Power Control Centers (PCC)")
      || (slug === "solar-solution-providers" && section.kind === "intro")
      || (slug === "highway-electrical-automation-service-providers" && section.kind === "intro")
      || slug === "field-instruments"
      ? { ...section, media: "" }
      : section,
  );
  if (slug === "highway-electrical-automation-service-providers") {
    return (
      <article className="solution-technical legacy-content highway-article" aria-label={title + " details"}
        dangerouslySetInnerHTML={{ __html: sections.map(section => section.media + section.html).join("") }} />
    );
  }
  const firstFaq = sections.findIndex(section => section.kind === "faq");

  return (
    <article className="solution-technical" aria-label={title + " details"}>
      {sections.map((section, index) => (
        <section key={index} className={`solution-chapter solution-chapter-${section.kind}${section.media ? " solution-chapter-with-media" : ""}`} data-solution-reveal>
          {index === firstFaq && beforeFaq}
          <div className="container solution-chapter-inner">
            {section.media && <div className="solution-source-media" dangerouslySetInnerHTML={{ __html: section.media }} />}
            <div className="legacy-content solution-chapter-copy" dangerouslySetInnerHTML={{ __html: section.html }} />
          </div>
        </section>
      ))}
    </article>
  );
}
