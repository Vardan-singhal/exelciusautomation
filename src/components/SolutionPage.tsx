import Link from "next/link";
import Image from "./SiteImage";
import { industries, projects, solutions } from "@/data/site";
import { pageBanners } from "@/data/pageBanners";
import { findPage } from "@/lib/content";
import { EnquiryButton } from "./EnquiryProvider";
import { EnquiryCTA, PageHero, SectionHeading, SourceFAQs } from "./Common";
import SolutionContent from "./SolutionContent";
import SolutionReveal from "./SolutionReveal";
import { categories } from "@/data/category-navigation.json";
import { tunnelSystems } from "@/data/tunnel-automation";
import { highwayProducts } from "@/data/highway-products";
import { electricalProducts } from "@/data/electrical-products";
import { solarProducts } from "@/data/solar-products";
import { pageHref } from "@/lib/page-urls";
import "./Solutions.css";

const digitalProducts = ["Condition Monitoring", "Device Verification", "Smarter Maintenance"];

function SolutionLinks({ items }: { items: (typeof categories)[number]["items"] }) {
  return <ul>{items.map(item => (
    <li key={item.slug}><Link href={"/" + item.slug.toLowerCase()}>{item.label}</Link></li>
  ))}</ul>;
}

export default function SolutionPage({ solution, page, fields }: { solution: (typeof solutions)[number]; page?: NonNullable<ReturnType<typeof findPage>>; fields?: Record<string, string> }) {
  const idx = solutions.indexOf(solution);
  const isIndustrial = solution.href === "/industrial-automation-service-providers";
  const isTunnel = solution.href === "/tunnel-automation";
  const isHighway = solution.href === "/highway-electrical-automation-service-providers";
  const isSolar = solution.href === "/solar-solution-providers";
  const p = page ?? findPage(solution.href.slice(1))!;
  const relevantProjects = projects.filter(project => isTunnel ? project.id === "tunnel-systems" : project.solution === idx);
  const navigationGroups = categories.filter(category => solution.groups.includes(category.id));
  const solarNavigation = isSolar
    ? navigationGroups.find(category => category.id === "solar-solutions")
    : undefined;
  const highwayNavigation = isHighway
    ? navigationGroups.find(category => category.id === "highway-solutions")
    : undefined;
  const sidebarGroups = isSolar ? [] : navigationGroups.filter(category => category !== highwayNavigation);
  return (
    <SolutionReveal variant={idx}>
      <PageHero label="OUR SOLUTIONS" banner={fields?.banner_image || (isHighway ? undefined : pageBanners[solution.href])}
        image={isHighway ? solution.cardImage : undefined} title={p.heading}
        titleAs={/<h1\b/i.test(p.html) ? "p" : "h1"} text={fields?.subtitle || solution.description} />
      <div className="container solution-body-layout">
        <div className="solution-primary">
          <section className="solution-overview" data-solution-reveal>
            <div className="solution-overview-grid">
              <div className="solution-overview-copy">
                <SectionHeading label="ENGINEERED AROUND YOUR REQUIREMENTS" title={solution.short} />
                <ul className="capability-list">{(fields?.features?.split(/\r?\n/).filter(Boolean) || solution.capabilities).map(capability => <li key={capability}>{capability}</li>)}</ul>
                <EnquiryButton className="button">Discuss Your Project</EnquiryButton>
              </div>
              <div className="solution-overview-image">
                <Image src={fields?.product_image || solution.image} alt={solution.title + " equipment"} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 55vw, 400px" />
              </div>
            </div>
          </section>
          <SolutionContent html={p.html} slug={p.slug} title={solution.title} beforeFaq={solarNavigation && (
            <nav className="solution-product-links" aria-labelledby="solar-product-links-heading">
              <h2 id="solar-product-links-heading">{solarNavigation.title}</h2>
              <div className="solution-product-grid">
                {solarNavigation.items.map(item => (
                  <Link className="solution-product" key={item.slug} href={"/" + item.slug.toLowerCase()}>{item.label}</Link>
                ))}
              </div>
            </nav>
          )} />
        </div>
        <aside className="solution-navigation" aria-labelledby="solution-navigation-heading">
          {highwayNavigation ? <>
            <nav aria-labelledby="solution-navigation-heading">
              <h2 className="solution-navigation-title" id="solution-navigation-heading">{highwayNavigation.title}</h2>
              <SolutionLinks items={highwayNavigation.items} />
            </nav>
            <h3 className="solution-navigation-title" id="solution-products-heading">Products &amp; Systems</h3>
          </> : <>
            <span className="eyebrow">EXPLORE THIS SOLUTION</span>
            <h2 id="solution-navigation-heading">{isIndustrial ? solution.title : isTunnel ? "Tunnel Systems" : "Products & Systems"}</h2>
            <p>{isIndustrial ? "Explore the products and system of industrial automation." : `Explore our ${solution.title.toLowerCase()} range.`}</p>
          </>}
          <nav aria-labelledby={highwayNavigation ? "solution-products-heading" : undefined}
            aria-label={highwayNavigation ? undefined : `${solution.title} products and systems`}>
            {isSolar && <ul>{solarProducts.map(product => <li key={product.slug}><Link href={pageHref(product.url)}>{product.heading}</Link></li>)}</ul>}
            {isTunnel && <ul>{tunnelSystems.map(system => <li key={system.id}><Link href={"#" + system.id}>{system.title}</Link></li>)}</ul>}
            {sidebarGroups.map(category => (
              <div className="solution-navigation-group" key={category.id}>
                {navigationGroups.length > 1 && <h3>{category.title}</h3>}
                <SolutionLinks items={category.items} />
              </div>
            ))}
            {solution.href === "/field-instruments" && <div className="solution-navigation-group">
              <ul>{digitalProducts.map(label => <li key={label}>
                <span className="solution-navigation-item">{label}</span>
              </li>)}</ul>
            </div>}
            {solution.href === "/pcc-and-mcc-panel" && <div className="solution-navigation-group">
              <h3>Electrical Panels &amp; Accessories</h3>
              <ul>{electricalProducts.map(label => <li key={label}>
                <span className="solution-navigation-item">{label}</span>
              </li>)}</ul>
            </div>}
            {isHighway && <div className="solution-navigation-group">
              <h3>Highway Products &amp; Installation</h3>
              <ul>{highwayProducts.map(item => <li key={item.label}>
                {item.href ? <Link href={pageHref(item.href)}>{item.label}</Link> : <span className="solution-navigation-item">{item.label}</span>}
              </li>)}</ul>
            </div>}
          </nav>
        </aside>
      </div>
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
