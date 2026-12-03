import Link from "next/link";
import { load } from "cheerio";
import Image from "./SiteImage";
import { industries, projects, solutions } from "@/data/site";
import { pageBanners } from "@/data/pageBanners";
import { findPage, pages } from "@/lib/content";
import { EnquiryButton } from "./EnquiryProvider";
import { EnquiryCTA, PageHero, SectionHeading, SourceFAQs } from "./Common";
import { equipmentLinks } from "./ProductEquipment";
import SolutionContent from "./SolutionContent";
import SolutionReveal from "./SolutionReveal";
import { categories } from "@/data/category-navigation.json";
import { tunnelSystems } from "@/data/tunnel-automation";
import { highwayProducts } from "@/data/highway-products";
import "./Solutions.css";

export default function SolutionPage({ solution }: { solution: (typeof solutions)[number] }) {
  const idx = solutions.indexOf(solution);
  const isTunnel = solution.href === "/tunnel-automation";
  const isHighway = solution.href === "/highway-electrical-automation-service-providers";
  const p = findPage(solution.href.slice(1))!;
  const related = pages.filter(page =>
    (solution.groups.includes(page.group) || (idx === 4 && ["SCADA", "Human-Machine-Interfaces"].includes(page.slug)))
    && "/" + page.slug !== solution.href,
  );
  const relevantProjects = projects.filter(project => isTunnel ? project.id === "tunnel-systems" : project.solution === idx);
  const navigationGroups = categories.filter(category => solution.groups.includes(category.id));
  const equipment = equipmentLinks(p.slug, related).map(item => {
    const page = findPage(item.slug);
    const source = load(page?.html || "", null, false);
    const image = source("img").first();
    return { ...item, image: image.attr("src"), alt: image.attr("alt") || item.label };
  });
  return (
    <SolutionReveal variant={idx}>
      <PageHero label="OUR SOLUTIONS" banner={isHighway ? undefined : pageBanners[solution.href]}
        image={isHighway ? solution.cardImage : undefined} title={p.heading}
        titleAs={/<h1\b/i.test(p.html) ? "p" : "h1"} text={solution.description} />
      <div className="container solution-body-layout">
        <div className="solution-primary">
          <section className="solution-overview" data-solution-reveal>
            <div className="solution-overview-grid">
              <div className="solution-overview-copy">
                <SectionHeading label="ENGINEERED AROUND YOUR REQUIREMENTS" title={solution.short} />
                <ul className="capability-list">{solution.capabilities.map(capability => <li key={capability}>{capability}</li>)}</ul>
                <EnquiryButton className="button">Discuss Your Project</EnquiryButton>
              </div>
              <div className="solution-overview-image">
                <Image src={solution.image} alt={solution.title + " equipment"} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 55vw, 400px" />
              </div>
            </div>
          </section>
          <SolutionContent html={p.html} slug={p.slug} title={solution.title} />
        </div>
        <aside className="solution-navigation" aria-labelledby="solution-navigation-heading">
          <span className="eyebrow">EXPLORE THIS SOLUTION</span>
          <h2 id="solution-navigation-heading">{isTunnel ? "Tunnel Systems" : "Products & Systems"}</h2>
          <p>Explore our {solution.title.toLowerCase()} range.</p>
          <nav aria-label={`${solution.title} products and systems`}>
            {isTunnel && <ul>{tunnelSystems.map(system => <li key={system.id}><Link href={"#" + system.id}>{system.title}</Link></li>)}</ul>}
            {navigationGroups.map(category => (
              <div className="solution-navigation-group" key={category.id}>
                {navigationGroups.length > 1 && <h3>{category.title}</h3>}
                <ul>{category.items.map(item => <li key={item.slug}><Link href={"/" + item.slug}>{item.label}</Link></li>)}</ul>
              </div>
            ))}
            {isHighway && <div className="solution-navigation-group">
              <h3>Highway Products &amp; Installation</h3>
              <ul>{highwayProducts.map(item => <li key={item.label}>
                {item.href ? <Link href={item.href}>{item.label}</Link> : <span className="solution-navigation-item">{item.label}</span>}
              </li>)}</ul>
            </div>}
          </nav>
        </aside>
      </div>
      {solution.href !== "/solar-solution-providers" && equipment.length > 0 && <section className="solution-equipment" data-solution-reveal>
        <div className="container">
          <SectionHeading label="PRODUCTS & EQUIPMENT" title="The detail behind the solution." />
          {[equipment.filter(item => item.image), equipment.filter(item => !item.image)].map((group, index) => group.length > 0 && <div className={`solution-product-grid${index ? " solution-product-grid-text" : ""}`} key={index}>
            {group.map(item => <Link className={`solution-product${item.image ? "" : " solution-product-text"}`} href={item.href} key={item.slug}>
              {item.image && <div className="solution-product-image"><Image src={item.image} alt={item.alt} width={640} height={420} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw" /></div>}
              <div className="solution-product-copy"><p className="display-h3">{item.label}</p><span>Explore technical details</span></div>
            </Link>)}
          </div>)}
        </div>
      </section>}
      <section className="solution-applications" data-solution-reveal>
        <div className="container">
          <div className="solution-applications-grid">
            <SectionHeading label="APPLICATIONS" title="Built for demanding environments." />
            <div className="industry-tags">{(isTunnel ? ["Road tunnels", "Tunnel entrances & exits", "Tunnel control rooms", "Traffic monitoring & supervision"] : industries).map(industry => <span key={industry}>{industry}</span>)}</div>
          </div>
          {relevantProjects.length > 0 && <div className="solution-project-section">
            <p className="display-h2 subheading">Related project experience</p>
            <div className="related-projects">{relevantProjects.map(project => <Link href={"/gallery?project=" + project.id} key={project.id}>
              <span className="eyebrow">{project.status}</span>
              <p className="display-h3">{project.name}</p><p>{project.description}</p>
              <span className="text-link">View Project</span>
            </Link>)}</div>
          </div>}
        </div>
      </section>
      <SourceFAQs slug={p.slug} />
      <EnquiryCTA />
    </SolutionReveal>
  );
}
