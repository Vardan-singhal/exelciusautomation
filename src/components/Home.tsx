import Image from "./SiteImage";
import Link from "next/link";
import { EnquiryButton } from "./EnquiryProvider";
import { ArrowUpRight, ChevronDown, Cpu, Network, Wrench } from "lucide-react";
import { solutions, projects } from "@/data/site";
import home from "@/data/home-content.json";
import testimonials from "@/data/testimonials.json";
import { blogs, getBlogExcerpt } from "@/lib/content";
import { ClientLogoStrip, EnquiryCTA, SourceFAQs } from "./Common";
import HeroMedia from "./HeroMedia";
import CertificatesSection from "./CertificatesSection";
import HomeExperience, { IndustryAutoSlider, ScrollControls } from "./HomeExperience";
import HomeProjectCarousel from "./HomeProjectCarousel";
import "./HomeDesignTokens.css";
import "./HomeRefinement.css";

export default function Home() {
  const latestBlogs = [...blogs].sort((a, b) => b.blog_date.localeCompare(a.blog_date) || Number(b.id) - Number(a.id)).slice(0, 8);
  return (
    <div className="home-experience">
      <HomeExperience />
      <HeroMedia>
        <div className="container hero-content">
          <span className="eyebrow">
            ENGINEERING POSSIBILITY. DELIVERING RELIABILITY.
          </span>
          <h1>{home.primary}</h1>
          <p>
            Integrated automation, electrical engineering, highway, tunnel and
            solar solutions. Designed for reliable performance.
          </p>
          <div className="hero-actions">
            <EnquiryButton className="button">
              Discuss Your Project
            </EnquiryButton>
            <a className="button outline" href="#solutions">
              Explore Our Solutions
            </a>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>INDUSTRIAL AUTOMATION & INFRASTRUCTURE SOLUTIONS</span>
          <a href="#about" aria-label="Scroll to about Exelcius">
            SCROLL TO EXPLORE <ChevronDown size={17} />
          </a>
        </div>
      </HeroMedia>
      <section className="section services-overview" aria-labelledby="services-overview-heading">
        <div className="container">
          <div className="services-overview-heading">
            <div className="section-heading">
              <span className="eyebrow">WHAT WE DO</span>
              <h2 className="section-title" id="services-overview-heading">Services Overview</h2>
            </div>
            <p>Connected engineering services for industrial operations, essential infrastructure and reliable energy systems.</p>
          </div>
          <div className="services-overview-viewport" aria-label="Services overview carousel; hover to pause">
            <div className="services-overview-track">
              {[false, true].map((duplicate) => (
                <div className="services-overview-group" key={duplicate ? "duplicate" : "original"} aria-hidden={duplicate || undefined} inert={duplicate ? true : undefined}>
                  {solutions.map((service, index) => (
                    <Link className="services-overview-card" href={service.href} key={service.href}>
                      <span className="services-overview-number">{String(index + 1).padStart(2, "0")}</span>
                      <h3>{service.title}</h3>
                      <p>{service.description}</p>
                      <span className="services-overview-link">Explore service <ArrowUpRight size={18} aria-hidden="true" /></span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div className="container">
          <div>
            <strong>Established in 2021</strong>
            <span>Built on engineering expertise</span>
          </div>
          <div>
            <Cpu />
            <strong>Engineering & integration</strong>
            <span>Control. Power. Intelligence.</span>
          </div>
          <div>
            <Wrench />
            <strong>In-house manufacturing</strong>
            <span>Panels, batteries & field equipment</span>
          </div>
          <div>
            <Network />
            <strong>Industry & infrastructure</strong>
            <span>From plant floor to open highway</span>
          </div>
        </div>
      </section>

      <div className="company-experience">
      <section className="section about-intro container" id="about">
        <div className="about-copy">
          <span className="eyebrow">WE ARE EXELCIUS AUTOMATION</span>
          <p className="display-h2">Technology, power &amp; infrastructure. Connected.</p>
          <p>{home.introduction}</p>
          <ul className="source-introduction-points">{home.introductionPoints.map(point => <li key={point}>{point}</li>)}</ul>
          <p>We bring together engineering, consulting, manufacturing and system integration for industrial processes and infrastructure. From the control panel to the field, we work alongside your team through design, installation and commissioning.</p>
          <Link className="text-link" href="/about-us">Discover Exelcius</Link>
        </div>
        <div className="about-photo">
          <Image src="/images/gallery-img/6.jpeg" alt="Exelcius electrical panel assembly" fill sizes="(max-width:760px) 100vw,45vw" />
          <div className="photo-caption"><span>ENGINEERED TO WORK TOGETHER</span><strong>From concept.<br />To commissioning.</strong></div>
        </div>
      </section>
      <section className="section director-overview" aria-labelledby="director-overview-heading">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">OUR LEADERSHIP</span>
            <h2 className="section-title" id="director-overview-heading">About Our Directors</h2>
          </div>
          <div className="director-overview-grid">
            <article className="director-overview-card">
              <Image src="/profile/image9.png" alt="Puneet Audichya, Business and Sales Director" width={350} height={400} sizes="(max-width:760px) 100vw, 220px" />
              <div>
                <span className="eyebrow">BUSINESS &amp; SALES DIRECTOR</span>
                <h3>Puneet Audichya</h3>
                <p>Puneet leads company operations and business responsibilities across regions. His previous experience includes Emerson Process, ABB, Rockwell Automation, Honeywell and Pepperl+Fuchs in India.</p>
              </div>
            </article>
            <article className="director-overview-card">
              <Image src="/profile/image10.png" alt="Shikha Audichya, Finance Director" width={350} height={400} sizes="(max-width:760px) 100vw, 220px" />
              <div>
                <span className="eyebrow">FINANCE DIRECTOR</span>
                <h3>Shikha Audichya</h3>
                <p>A founding team member, Shikha brings more than 15 years of experience. Her professional background includes Bharti Airtel, where she received recognition for her work.</p>
              </div>
            </article>
          </div>
          <Link className="text-link director-overview-link" href="/about-us">Meet our team</Link>
        </div>
      </section>
      <section className="section how-we-work" aria-labelledby="how-we-work-heading">
        <div className="container">
          <div className="section-heading-row how-we-work-heading">
            <div className="section-heading">
              <span className="eyebrow">A CLEAR PATH FROM BRIEF TO SITE</span>
              <h2 className="section-title" id="how-we-work-heading">How We Work</h2>
            </div>
            <p>We bring engineering, equipment and field teams together through every stage of your project.</p>
          </div>
          <ol className="how-we-work-steps">
            <li><span>01</span><h3>Understand the requirement</h3><p>We learn about your process, site conditions and project goals.</p></li>
            <li><span>02</span><h3>Engineer the solution</h3><p>Our team develops the system design, equipment and integration plan around your needs.</p></li>
            <li><span>03</span><h3>Build and integrate</h3><p>We bring together panels, products and control systems, then prepare them for installation.</p></li>
            <li><span>04</span><h3>Install and commission</h3><p>We support on-site installation, commissioning and handover for reliable operation.</p></li>
          </ol>
        </div>
      </section>
      </div>
      <section className="section solutions-section" id="solutions">
        <div className="container">
          <div className="section-heading-row"><div className="section-heading"><span className="eyebrow">OUR CORE SOLUTIONS</span><h3 className="section-title">Our Main Leading Services</h3></div><p>Purpose-built solutions for the systems your operations depend on.</p></div>
          <div className="solution-editorial-viewport" aria-label="Core solutions carousel; hover to pause">
            <div className="solution-editorial-track">
              {[false, true].map((duplicate) => (
                <div className="solution-editorial-group" key={duplicate ? "duplicate" : "original"} aria-hidden={duplicate || undefined} inert={duplicate ? true : undefined}>
                  <div className="solution-editorial">
                    {solutions.map((s, i) => (
                      <Link
                        className={"solution-feature solution-" + i}
                        key={s.title}
                        href={s.href}
                      >
                        <div className="solution-image">
                          <Image
                            src={s.cardImage || s.image}
                            alt={duplicate ? "" : s.cardImageAlt || s.title + " equipment and systems"}
                            style={{ objectPosition: s.cardImagePosition || "center" }}
                            fill
                            sizes={
                              i === 0
                                ? "(max-width: 760px) 100vw, 50vw"
                                : "(max-width: 760px) 100vw, 33vw"
                            }
                          />
                        </div>
                        <div className="solution-copy">
                          <span className="eyebrow">{s.short}</span>
                          <p className="display-h3">{s.title}</p>
                          <p>{s.description}</p>
                          <span className="text-link">Explore Solution</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>


          <div className="source-services-viewport" aria-label="Detailed services carousel; hover to pause">
            <div className="source-services-track">
              {[false, true].map((duplicate) => (
                <div className="source-services-group" key={duplicate ? "duplicate" : "original"} aria-hidden={duplicate || undefined} inert={duplicate ? true : undefined}>
                  {home.services.map((service) => (
                    <details key={service.title}>
                      <summary><h4>{service.title}</h4></summary>
                      <Image src={service.src} alt={duplicate ? "" : service.alt} width={755} height={397} sizes="(max-width:760px) 86vw, (max-width:1000px) 48vw, 33vw" />
                      <p>{service.description}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section industries-section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">INDUSTRY EXPERIENCE</span><h2>Our Focused Industries</h2></div>
          <ScrollControls selector=".source-industry-viewport" label="industries" />
          <IndustryAutoSlider>
            <div className="source-industry-grid source-industry-track">
              {[false, true].map((duplicate) => (
                <div className="source-industry-group" key={duplicate ? "duplicate" : "original"} aria-hidden={duplicate || undefined} inert={duplicate ? true : undefined}>
                  {home.industries.map((industry) => (
                    <article key={industry.title}>
                      <Image src={industry.src} alt={duplicate ? "" : industry.alt} width={600} height={350} sizes="(max-width:760px) 86vw, (max-width:1000px) 48vw, 33vw" />
                      <h3>{industry.title}</h3>
                      <details><summary>Industry applications</summary><h4>{industry.detailTitle}</h4><p>{industry.description}</p></details>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </IndustryAutoSlider>
        </div>
      </section>
      <section className="section source-partners">
        <div className="container">
        <div className="section-heading"><span className="eyebrow">TECHNOLOGY &amp; EQUIPMENT</span><h3 className="section-title">Our Trusted Partners</h3></div>
        <div className="source-partner-logos" tabIndex={0} role="region" aria-label="Trusted partner logos; hover or focus to pause scrolling">
          <div className="source-partner-track">
            {[false, true].map((duplicate) => (
              <div className="source-partner-group" key={String(duplicate)} aria-hidden={duplicate ? true : undefined}>
                {home.partners.map((partner) => <Image key={partner.src} src={partner.src} alt={duplicate ? "" : partner.alt} width={210} height={110} />)}
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>
      <section className="section why">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">THE EXELCIUS APPROACH</span><h3 className="section-title">Why to Choose Exelcius Automation</h3></div>
          <div className="advantages source-advantages">{home.advantages.map((advantage) => <div key={advantage.title}><h4>{advantage.title}</h4><p>{advantage.description}</p></div>)}</div>
        </div>
      </section>
      <section className="section container home-blog-section">
        <div className="section-heading-row"><div className="section-heading"><span className="eyebrow">ENGINEERING KNOWLEDGE</span><h3 className="section-title">Our Blogs</h3></div><Link href="/blogs" className="text-link">View All Blogs</Link></div>
        <div className="blog-grid source-home-blogs" tabIndex={0} aria-label="Latest blogs; scroll to explore all eight posts">{latestBlogs.map((blog) => (
          <Link className="blog-card" href={"/" + blog.slug} key={blog.slug}>
            <div className="blog-image"><Image src={blog.image} alt={blog.title} fill sizes="(max-width:760px) 100vw,33vw" /></div>
            <h4>{blog.title}</h4><p className="blog-excerpt">{getBlogExcerpt(blog)}</p><time dateTime={blog.blog_date}>{blog.blog_date}</time><span className="text-link">Read Blog</span>
          </Link>
        ))}</div>
        <ScrollControls selector=".source-home-blogs" label="articles" />
      </section>
      <section className="home-delivered-projects" aria-labelledby="delivered-projects-heading">
        <div className="container">
          <h3 id="delivered-projects-heading">Major Delivered Projects</h3>
          <div className="delivered-project-list" dangerouslySetInnerHTML={{ __html: home.projectHtml }} />
          <HomeProjectCarousel items={projects.filter(project => project.id === 'jhansi-solar' || project.id === 'jltl-demo').map(project => ({id:project.id,name:project.name,category:project.category,image:project.image!,description:project.description}))} />
          <div className="project-enquiry"><EnquiryButton className="button">Discuss Your Project</EnquiryButton></div>
        </div>
      </section>
      <div className="quality-experience">
      <CertificatesSection />
      <section className="section testimonials">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">OUR CUSTOMERS&rsquo; PERSPECTIVE</span><h2>What Our Clients Say<span className="source-heading-line">About Our Solar Solutions</span></h2></div>
          <div className="testimonial-grid">
            {testimonials.map((testimonial) => (
              <figure key={testimonial.name}><span className="quote-mark">&ldquo;</span><blockquote>{testimonial.text}</blockquote><figcaption><Image src={testimonial.image} alt={testimonial.name} width={54} height={54} /><div><strong>{testimonial.name}</strong>{testimonial.roles.map((role) => <span key={role}>{role}</span>)}</div></figcaption></figure>
            ))}
          </div>
          <ScrollControls selector=".testimonial-grid" label="testimonials" />
        </div>
      </section>
      <ClientLogoStrip />
      <SourceFAQs slug="" />
      </div>
      <EnquiryCTA />
    </div>
  );
}
