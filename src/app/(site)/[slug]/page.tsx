import { notFound, permanentRedirect } from "next/navigation";
import {
  AboutPage,
  BlogPage,
  BlogsPage,
  CareerPage,
  ContactPage,
  GalleryPage,
  ProductPage,
  SolutionPage,
} from "@/components/DetailPages";
import { solutions } from "@/data/site";
import {
  findPage,
  findBlog,
  getSchemas,
  jsonLd,
} from "@/lib/content";
import { blogSourceSlug, blogView, managedCanonical, managedMetadata, managedSchema, pageView, publicBlogs, publicContent, publicPages } from "@/lib/admin/content";
import Link from "next/link";
import Home from "@/components/Home";
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ slug?: string; project?: string; view?: string }>;
};
async function resolveRoute({ params, searchParams }: Props) {
  let { slug } = await params;
  const query = await searchParams;
  if (slug.toLowerCase() === "blog.php" && query.slug !== undefined) notFound();
  slug = slug.replace(/\.php$/i, "");
  const blogQuery = slug === "blog" && !!query.slug;
  const homeQuery = slug === "page" && (!query.slug || query.slug === "index");
  if (["blog", "page"].includes(slug) && typeof query.slug === "string" && query.slug) slug = query.slug;
  if (homeQuery) slug = "";
  slug = findPage(slug)?.slug || findBlog(slug)?.slug || slug;
  const pageRecord = blogQuery ? undefined : await publicContent("page", slug);
  const page = blogQuery ? undefined : pageView(slug, pageRecord);
  const blogRecord = !page && !pageRecord ? await publicContent("blog", slug) : undefined;
  const blog = !page && !pageRecord ? blogView(slug, blogRecord) : undefined;
  const record = pageRecord ?? blogRecord;
  if (record && record.status !== "published") notFound();
  if (blogRecord && blogRecord.slug !== slug.toLowerCase()) {
    const target = encodeURIComponent(blogRecord.slug);
    permanentRedirect(findPage(blogRecord.slug) ? "/blog?slug=" + target : "/" + target);
  }
  return { slug, query, blogQuery, page, blog, record };
}
export async function generateMetadata(props: Props) {
  const { slug, blogQuery, record } = await resolveRoute(props);
  return managedMetadata(slug, blogQuery, record);
}

export default async function Page(props: Props) {
  const { slug, query, blogQuery, page, blog, record } = await resolveRoute(props);
  const blogViewSlug = record?.kind === "blog" ? blogSourceSlug(record) : undefined;
  const fields = record?.fields;
  let content;
  if (!slug) content = <Home fields={fields} />;
  else if (blogQuery && blog) content = <BlogPage slug={slug} blog={blog} viewSlug={blogViewSlug} />;
  else if (slug === "about-us") content = <AboutPage page={page} fields={fields} />;
  else if (slug === "contact") content = <ContactPage page={page} fields={fields} />;
  else if (slug === "career") content = <CareerPage page={page} fields={fields} />;
  else if (slug === "blogs") content = <BlogsPage page={page} fields={fields} />;
  else if (slug === "gallery")
    content = <GalleryPage project={query.project} view={query.view} page={page} fields={fields} />;
  else if (slug === "sitemap.html") {
    const [pages, blogs] = await Promise.all([publicPages(), publicBlogs()]);
    content = (
      <section className="section container">
        <h1>Website sitemap</h1>
        <div className="product-links">
          {pages.map((p) => (
            <Link key={p.url} href={p.url}>
              {p.title}
            </Link>
          ))}
          {blogs.map((b) => (
            <Link key={b.slug} href={(findPage(b.slug) ? "/blog?slug=" : "/") + b.slug.toLowerCase()}>
              {b.title}
            </Link>
          ))}
        </div>
      </section>
    );
  } else {
    const solution = solutions.find((s) => s.href === "/" + slug);
    if (solution) content = <SolutionPage solution={solution} page={page} fields={fields} />;
    else if (page) content = <ProductPage slug={slug} page={page} fields={fields} />;
    else if (blog) content = <BlogPage slug={slug} blog={blog} viewSlug={blogViewSlug} />;
    else notFound();
  }
  const schemas = blogQuery ? [] : getSchemas(slug);
  const schema = managedSchema(slug, record);
  if (schema) schemas.push(schema);
  if (blog && !schemas.some((s) => s["@type"] === "Article"))
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: blog.title,
      datePublished: blog.blog_date,
      author: { "@type": "Person", name: blog.admin_name },
      publisher: {
        "@type": "Organization",
        name: "Exelcius Automation Private Limited",
      },
    });
  return (
    <>
      <link rel="canonical" href={managedCanonical(slug, blogQuery, record)} />
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(s) }}
        />
      ))}
      {content}
    </>
  );
}
