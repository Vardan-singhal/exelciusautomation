import { solutionSections } from "@/lib/solution-layout";

export default function SolutionContent({ html, slug, title }: { html: string; slug: string; title: string }) {
  return (
    <article className="solution-technical" aria-label={title + " details"}>
      {solutionSections(html, slug).map((section, index) => (
        <section key={index} className={`solution-chapter solution-chapter-${section.kind}${section.media ? " solution-chapter-with-media" : ""}`} data-solution-reveal>
          <div className="container solution-chapter-inner">
            {section.media && <div className="solution-source-media" dangerouslySetInnerHTML={{ __html: section.media }} />}
            <div className="legacy-content solution-chapter-copy" dangerouslySetInnerHTML={{ __html: section.html }} />
          </div>
        </section>
      ))}
    </article>
  );
}
