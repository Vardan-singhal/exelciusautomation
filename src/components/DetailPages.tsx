import Image from "./SiteImage";
import { load } from "cheerio";
import Link from "next/link";
import { EnquiryButton } from "./EnquiryProvider";
import { contact, projects, solutions } from "@/data/site";
import { findBlog, findPage, getBlogExcerpt } from "@/lib/content";
import { blogView, countBlogView, publicBlogs, publicContact, publicContent, publicPages } from "@/lib/admin/content";
import { databaseConfigured } from "@/lib/admin/db";
import { enquiryWhatsApp } from "@/lib/enquiry";
import CareerApplicationForm from "./CareerApplicationForm";
import {
  Advantages,
  EnquiryCTA,
  PageHero,
  SectionHeading,
  SourceFAQs,
} from "./Common";
import ProjectGallery from "./ProjectGallery";
import EnquiryForm from "./EnquiryForm";
import { pageBanners } from "@/data/pageBanners";
import { solarProducts } from "@/data/solar-products";
import ProductEquipment from "./ProductEquipment";
import ProductReportArticle from "./ProductReportArticle";
import AboutTimeline from "./AboutTimeline";
export function RetainedContent({
  html,
  label = "Technical information & specifications",
}: {
  html: string;
  label?: string;
}) {
  return html ? (
    <section className="container retained">
      <details>
        <summary>{label}</summary>
        <div
          className="legacy-content"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </details>
    </section>
  ) : null;
}
export { default as SolutionPage } from "./SolutionPage";
type ManagedDetailProps = { page?: NonNullable<ReturnType<typeof findPage>>; fields?: Record<string, string> };

export async function ProductPage({ slug, page, fields }: { slug: string } & ManagedDetailProps) {
  const p = page ?? findPage(slug)!;
  const solarProduct = solarProducts.find(product => product.slug === p.slug);
  const { detailImage, reportImage } = solarProduct ?? {};
  const related = (await publicPages()).filter((x) => x.group === p.group && x.slug !== p.slug);
  const relatedBlog = blogView(slug, await publicContent("blog", slug));
  return (
    <>
      <PageHero
        label={
          p.group === "articles-solutions"
            ? "ENGINEERING INSIGHTS"
            : "PRODUCTS & CAPABILITIES"
        }
        title={p.heading}
        banner={fields?.banner_image || undefined}
        text={fields?.subtitle || undefined}
        hideBreadcrumbs={Boolean(solarProduct)}
        titleAs={/<h1\b/i.test(p.html) ? "p" : "h1"}
      />
      <div className="container detail-layout">
        {fields?.product_image ? <Image src={fields.product_image} alt={p.heading} width={950} height={650} className="product-detail-image" /> :
          detailImage && <Image {...detailImage} alt={p.heading} className="product-detail-image" />}
        {reportImage ? <ProductReportArticle html={p.html} report={reportImage} /> : <article
          className="legacy-content"
          dangerouslySetInnerHTML={{ __html: p.html }}
        />}
        {!detailImage && <aside className="detail-aside">
          <span className="eyebrow">ENGINEERING SUPPORT</span>
          <p className="display-h2">Find the right fit for your project.</p>
          <p>
            Discuss selection, technical requirements and system integration
            with our team.
          </p>
          <EnquiryButton className="button">
            Discuss Your Project
          </EnquiryButton>
          {relatedBlog && (
            <Link className="text-link" href={(findPage(relatedBlog.slug) ? "/blog?slug=" : "/") + relatedBlog.slug.toLowerCase()}>
              Read the related insight
            </Link>
          )}
          <p className="display-h3">Related information</p>
          {related.map((x) => (
            <Link key={x.slug} href={x.url}>
              {x.heading}
            </Link>
          ))}
        </aside>}
      </div>
      {fields?.features && <ul className="container capability-list">{fields.features.split(/\r?\n/).filter(Boolean).map((feature, i) => <li key={i}>{feature}</li>)}</ul>}
      <ProductEquipment slug={p.slug} related={related} />
      <SourceFAQs slug={p.slug} />
      <EnquiryCTA />
    </>
  );
}
export function AboutPage({ page, fields }: ManagedDetailProps = {}) {
  const p = page ?? findPage("about-us")!;
  const aboutContent = load(p.html, null, false);
  aboutContent("img").remove();
  aboutContent("div").toArray().reverse().forEach(node => {
    aboutContent(node).replaceWith(aboutContent(node).contents());
  });
  aboutContent("section").each((_, node) => {
    if (!aboutContent(node).text().trim()) aboutContent(node).remove();
  });

  return (
    <>
      <PageHero
        label="ABOUT EXELCIUS"
        banner={fields?.banner_image || pageBanners["/about-us"]}
        title={p.heading}
        text={fields?.subtitle || "An industrial automation, electrical engineering and infrastructure solutions partner."}
      />
      <section className="section container about-intro">
        <div>
          <SectionHeading
            label="ESTABLISHED IN 2021"
            title="Engineering the complete picture."
          />
          <p>
            Exelcius Automation specializes in engineering, consulting,
            manufacturing and the integration of automated production systems.
            We combine mechanics, electrical systems, automation,
            instrumentation and information systems for manufacturing and
            industrial processes.
          </p>
          <p>
            We involve customers throughout each project, bringing together
            technology integration, domain knowledge, customer support and
            on-site execution.
          </p>
        </div>
        <div className="about-photo">
          <Image
            src="/images/gallery-img/8.jpg"
            alt="Exelcius Team Celebration"
            fill
            sizes="(max-width:760px) 100vw, 45vw"
          />
        </div>
      </section>
      <section className="section soft">
        <div className="container two-column">
          <div>
            <span className="eyebrow">OUR VISION</span>
            <p className="display-h2">
              Smart automation.
              <br />
              Sustainable infrastructure.
            </p>
            <p>
              To become a global leader in smart automation and sustainable
              infrastructure solutions, shaping the future of industries,
              tunnels, highways, and urban mobility.
            </p>
          </div>
          <div>
            <span className="eyebrow">OUR MISSION</span>
            <p className="display-h2">
              Reliable systems.
              <br />
              Long-term value.
            </p>
            <p>
              By integrating advanced automation, renewable energy, and
              intelligent monitoring systems, we help industries and governments
              build reliable, energy-efficient, and future-ready infrastructure.
            </p>
          </div>
        </div>
      </section>
      <section className="section container">
        <SectionHeading
          label="OUR LEADERSHIP"
          title="People behind the engineering."
        />
        <div className="leadership">
          <div>
            <Image
              src="/profile/image9.png"
              alt="Puneet Audichya"
              width={350}
              height={400}
            />
            <div>
              <span className="eyebrow">BUSINESS & SALES DIRECTOR</span>
              <p className="display-h3">Puneet Audichya</p>
              <p>
                Puneet leads company operations and business responsibilities
                across regions. His previous experience includes Emerson
                Process, ABB, Rockwell Automation, Honeywell and Pepperl+Fuchs
                in India.
              </p>
            </div>
          </div>
          <div>
            <Image
              src="/profile/image10.png"
              alt="Shikha Audichya"
              width={350}
              height={400}
            />
            <div>
              <span className="eyebrow">FINANCE DIRECTOR</span>
              <p className="display-h3">Shikha Audichya</p>
              <p>
                A founding team member, Shikha brings more than 15 years of
                experience. Her professional background includes Bharti Airtel,
                where she received recognition for her work.
              </p>
            </div>
          </div>
        </div>
      </section>
      <AboutTimeline />
      <section className="section container about-company-content" aria-label="More about our company and capabilities">
        <div className="legacy-content" dangerouslySetInnerHTML={{ __html: aboutContent.html() }} />
      </section>
      <Advantages />
      <EnquiryCTA />
    </>
  );
}
export async function ContactPage({ page, fields }: ManagedDetailProps = {}) {
  const settings = await publicContact();
  const p = page ?? findPage("contact")!;
  return (
    <>
      <PageHero
        label="CONTACT OUR TEAM"
        banner={fields?.banner_image || (settings.contact_banner.replace(/^\//, "") !== contact.contact_banner ? settings.contact_banner : pageBanners["/contact"])}
        title={fields?.heading || (settings.contact_heading !== contact.contact_heading ? settings.contact_heading : p.heading)}
        text={fields?.subtitle || (settings.contact_intro !== contact.contact_intro ? settings.contact_intro : "Consultation, product selection or a new project — tell us what you have in mind.")}
        descriptionHtml={fields?.subtitle ? undefined : settings.contact_intro_html}
      />
      <section className="section container contact-layout">
        <div>
          <span className="eyebrow">EXELCIUS AUTOMATION PRIVATE LIMITED</span>
          <p className="display-h2">Let’s find the right solution.</p>
          <p>
            Reach our team directly, or prepare an enquiry with your project
            requirements.
          </p>
          <address>
            <strong>Visit us</strong>
            <p>{settings.address}</p>
            <a href={settings.map_link} target="_blank" rel="noreferrer">
              View location on Google Maps
            </a>
            <strong>Call our team</strong>
            <a href={"tel:" + settings.phone_primary.replace(/[^+\d]/g, "")}>
              {settings.phone_primary}
            </a>
            <a href={"tel:" + settings.phone_secondary.replace(/[^+\d]/g, "")}>
              {settings.phone_secondary}
            </a>
            <strong>Email</strong>
            <a href={"mailto:" + settings.email_sales}>{settings.email_sales}</a>
            <a href={"mailto:" + settings.email_support}>
              {settings.email_support}
            </a>
            <strong>Working hours</strong>
            <p>{settings.working_hours}</p>
          </address>
        </div>
        <EnquiryForm settings={{ email: settings.email_sales, whatsapp: enquiryWhatsApp(settings.whatsapp_number), online: databaseConfigured() }} />
      </section>
      {fields?.content !== undefined && <div className="container legacy-content" dangerouslySetInnerHTML={{ __html: p.html }} />}
      <section className="container contact-location" aria-label="Office location">
        <div className="contact-map">
          <iframe
            src={settings.map_embed_url}
            title="Exelcius Automation office location in Noida on Google Maps"
            width="800"
            height="520"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="contact-map-caption">
            <p>Visit our Noida office</p>
            <a href={settings.map_link} target="_blank" rel="noreferrer">Get directions</a>
          </div>
        </div>
      </section>
    </>
  );
}
export async function BlogsPage({ page, fields }: ManagedDetailProps = {}) {
  const p = page ?? findPage("blogs")!;
  const posts = await publicBlogs();
  return (
    <>
      <PageHero
        label="BLOGS"
        banner={fields?.banner_image || pageBanners["/blogs"]}
        title={p.heading}
        text={fields?.subtitle || "Explore automation, electrical systems, infrastructure and energy."}
      />
      <section className="section container">
        <div className="blog-grid">
          {[...posts]
            .sort((a, b) => b.blog_date.localeCompare(a.blog_date) || Number(b.id) - Number(a.id))
            .map((b) => (
              <Link className="blog-card" href={"/" + b.slug.toLowerCase()} key={b.slug}>
                {b.image && (
                  <div className="blog-image">
                    <Image
                      src={b.image}
                      alt={b.title}
                      fill
                      sizes="(max-width:760px) 100vw, 33vw"
                    />
                  </div>
                )}
                <h3>{b.title}</h3>
                <p className="blog-excerpt">{getBlogExcerpt(b)}</p>
                <time dateTime={b.blog_date}>
                  {new Date(b.blog_date).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </time>
                <span className="text-link">Read Insight</span>
              </Link>
            ))}
        </div>
      </section>
      <EnquiryCTA />
    </>
  );
}
export function BlogPage({ slug, blog, viewSlug }: { slug: string; blog?: NonNullable<ReturnType<typeof findBlog>>; viewSlug?: string }) {
  const b = blog ?? findBlog(slug)!;
  countBlogView(viewSlug ?? b.slug);
  return (
    <>
      <PageHero label="ENGINEERING INSIGHTS" title={b.title} />
      <article className={b.image ? "article container article-with-image" : "article container"}>
        <div className="article-meta">
          <span>{b.admin_name}</span>
          <time dateTime={b.blog_date}>{b.blog_date}</time>
          <Link href="/blogs">All Insights</Link>
        </div>
        {b.image && (
          <div className="article-image">
            <Image
              src={b.image}
              alt={b.title}
              fill
              sizes="(max-width:760px) 100vw, (max-width:1280px) 34vw, 380px"
              priority
            />
          </div>
        )}
        <div
          className="legacy-content"
          dangerouslySetInnerHTML={{ __html: b.html }}
        />
      </article>
      <EnquiryCTA />
    </>
  );
}
export function GalleryPage({
  project,
  view,
  page,
  fields,
}: {
  project?: string;
  view?: string;
} & ManagedDetailProps) {
  const p = projects.find((p) => p.id === project);
  if (p)
    return (
      <>
        <PageHero label={p.category} title={p.name} text={p.description} />
        <section className="section container">
          <div className="project-overview">
            <div>
              <span className="eyebrow">{p.status}</span>
              <p className="display-h2">{p.client}</p>
              <p className="display-h3">Scope & supplied solutions</p>
              <ul className="capability-list">
                {p.scope.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {p.note && <p className="source-note">{p.note}</p>}
              <p className="source-note">Source: {p.source}.</p>
              <Link href={solutions[p.solution].href} className="text-link">
                Explore {solutions[p.solution].title}
              </Link>
            </div>
            {p.image && (
              <div className="project-detail-image">
                <Image
                  src={p.image}
                  alt={
                    p.id === "hindalco"
                      ? "Ravi Kumar Gupta"
                      : p.name +
                        (p.id === "tunnel-systems"
                          ? " — indicative technical screen"
                          : " — source photograph")
                  }
                  width={800}
                  height={650}
                />
              </div>
            )}
          </div>
          {p.gallery.length > 0 && (
            <div className="photo-grid">
              {p.gallery.map((s, i) => (
                <Image
                  key={s}
                  src={s}
                  alt={p.name + " installation photograph " + (i + 1)}
                  width={700}
                  height={600}
                />
              ))}
            </div>
          )}
          <Link href="/gallery?view=projects" className="text-link">
            View All Projects
          </Link>
        </section>
        <EnquiryCTA />
      </>
    );
  return (
    <>
      <PageHero
        label={view === "projects" ? "OUR PROJECTS" : "PROJECT GALLERY"}
        banner={
          fields?.banner_image || pageBanners[
            view === "projects" ? "/gallery?view=projects" : "/gallery"
          ]
        }
        title={(page ?? findPage("gallery")!).heading}
        text={fields?.subtitle || "Original photographs, delivered systems and project experience from our company portfolio."}
      />
      <section className="section container">
        {view === "projects" && <ProjectGallery />}
        {view !== "projects" && (
          <>
            <SectionHeading
              label="BEHIND THE ENGINEERING"
              title="Our people. Our workplace."
            />
            <div className="photo-grid">
              {[
                "1.jpeg",
                "2.jpeg",
                "3.jpeg",
                "4.jpeg",
                "5.jpeg",
                "6.jpeg",
                "7.jpeg",
                "8.jpg",
                "9.jpg",
                "10.jpg",
              ].map((f, i) => (
                <Image
                  key={f}
                  src={"/images/gallery-img/" + f}
                  alt={
                    [
                      "Company leadership at the office",
                      "Exelcius workspace and equipment",
                      "Engineering workstation",
                      "Team member at a workstation",
                      "Company premises",
                      "Electrical panel assembly",
                      "Control panels in the workshop",
                      "Exelcius Team Celebration",
                      "Exelcius Team Celebration",
                      "Exelcius Team Moment",
                    ][i]
                  }
                  width={700}
                  height={530}
                />
              ))}
            </div>
          </>
        )}
      </section>
      <EnquiryCTA />
    </>
  );
}
export async function CareerPage({ page, fields }: ManagedDetailProps = {}) {
  const p = page ?? findPage("career")!;
  const settings = await publicContact();
  const online = databaseConfigured();
  return (
    <>
      <PageHero
        label="CAREERS"
        title={p.heading}
        banner={fields?.banner_image || undefined}
        text={fields?.subtitle || "Engineering, consulting, manufacturing and automation — work on the systems that keep industry moving."}
      />
      <section className="section container two-column">
        <div>
          <SectionHeading
            label="WORK WITH EXELCIUS"
            title="Bring your engineering perspective."
          />
          <div
            className="legacy-content"
            dangerouslySetInnerHTML={{ __html: p.html }}
          />
        </div>
        <div className="career-contact">
          <p className="display-h2">Start a conversation with us.</p>
          <p>
            Tell us about your experience, skills and the role you are
            interested in. Attach your résumé when sending your email.
          </p>
          <a
            href={
              "mailto:" + settings.email_support + "?subject=Career%20enquiry"
            }
            className="button"
          >
            Email Your Profile
          </a>
          {online ? <CareerApplicationForm /> : <p className="form-note">
            Your email application opens to prepare your message. No application
            is submitted through this frontend.
          </p>}
        </div>
      </section>
    </>
  );
}
