import { cache } from "react";
import type { Metadata } from "next";
import { after } from "next/server";
import { blogs, findBlog, findPage, getCanonical, getMetadata, pages } from "@/lib/content";
import { imageSrc } from "@/lib/image-urls.mjs";
import { normalizePageLinks, pageHref, siteUrl } from "@/lib/page-urls";
import { contact } from "@/data/site";
import { database, databaseConfigured, readPublicData } from "./db";
import type { ContentKind, ContentRecord } from "./models";

export const contentKey = (kind: ContentKind, slug: string) => kind + ":" + slug.toLowerCase();
export const blogSourceSlug = (record: ContentRecord) => record._id.slice("blog:".length);

export function blogRouteFilter(slug: string) {
  return { kind: "blog" as const, $or: [{ _id: contentKey("blog", slug) }, { routeKey: slug.toLowerCase() }] };
}

type BlogViewCount = { _id: string; count: number };

export const adminBlogViews = cache(async () => {
  const recorded = await (await database()).collection<BlogViewCount>("blog_views").find().toArray();
  const counts = new Map(blogs.map(blog => [blog.slug.toLowerCase(), Number(blog.views) || 0]));
  for (const entry of recorded) counts.set(entry._id, (counts.get(entry._id) || 0) + entry.count);
  return counts;
});

export function countBlogView(slug: string) {
  if (!databaseConfigured()) return;
  after(async () => {
    try {
      await (await database()).collection<BlogViewCount>("blog_views").updateOne(
        { _id: slug.toLowerCase() }, { $inc: { count: 1 } }, { upsert: true },
      );
    } catch { /* Analytics should not affect article availability. */ }
  });
}

export function baselineRecord(kind: ContentKind, slug: string, currentSlug = slug): ContentRecord | undefined {
  const key = contentKey(kind, slug);
  if (kind === "blog") {
    const b = findBlog(slug);
    if (!b) return;
    const meta = getMetadata(b.slug, Boolean(findPage(b.slug)));
    const canonicalSlug = currentSlug.toLowerCase() === b.slug.toLowerCase() ? b.slug : currentSlug;
    return { _id: key, kind, slug: b.slug.toLowerCase(), status: "published", fields: {
      title: b.title, admin_name: b.admin_name, blog_date: b.blog_date, content: b.html,
      featured_image: b.image || "", category_id: b.category_id ?? "", meta_title: String(meta.title ?? ""),
      meta_description: meta.description ?? "", meta_keywords: b.meta_keywords ?? "",
      canonical_url: getCanonical(canonicalSlug, Boolean(findPage(canonicalSlug))),
    } };
  }
  const p = findPage(slug);
  if (!p && slug !== "") return;
  const meta = getMetadata(p?.slug ?? "");
  return { _id: key, kind, slug: p?.slug.toLowerCase() ?? "", status: "published", fields: {
    page_name: p?.title || "Home", heading: p?.heading || "", page_group: p?.group || "general",
    content: p?.html || "", meta_title: String(meta.title ?? ""), meta_description: meta.description ?? "",
    meta_keywords: typeof meta.keywords === "string" ? meta.keywords : "",
    canonical_url: getCanonical(p?.slug ?? ""), robots: typeof meta.robots === "string" ? meta.robots : "",
  } };
}

const listFields = ["title", "page_name", "heading", "page_group", "blog_date", "meta_title"] as const;
const listProjection = {
  kind: 1, slug: 1, status: 1, updatedAt: 1,
  ...Object.fromEntries(listFields.map(field => ["fields." + field, 1])),
};
const baselineLists = new Map<ContentKind, ReadonlyMap<string, ContentRecord>>();

function baselineList(kind: ContentKind) {
  const existing = baselineLists.get(kind);
  if (existing) return existing;
  const slugs = kind === "page" ? ["", ...pages.map(page => page.slug)] : blogs.map(blog => blog.slug);
  const records = new Map(slugs.map(slug => {
    const baseline = baselineRecord(kind, slug)!;
    const fields = Object.fromEntries(listFields.map(field => [field, baseline.fields[field]]));
    return [baseline._id, { ...baseline, fields }];
  }));
  baselineLists.set(kind, records);
  return records;
}

export async function listAdminContent(kind: ContentKind) {
  const records = await (await database()).collection<ContentRecord>("content").find({ kind }, { projection: listProjection }).toArray();
  const all = new Map(baselineList(kind));
  for (const record of records) {
    all.set(record._id, { ...record, fields: { ...all.get(record._id)?.fields, ...record.fields } });
  }
  return [...all.values()];
}

export async function getAdminContent(kind: ContentKind, slug: string) {
  const filter = kind === "blog" ? blogRouteFilter(slug) : { _id: contentKey(kind, slug) };
  const record = await (await database()).collection<ContentRecord>("content").findOne(filter);
  if (!record) return baselineRecord(kind, slug);
  if (record.slug !== slug) return;
  const baseline = baselineRecord(kind, kind === "blog" ? blogSourceSlug(record) : slug, slug);
  return { ...record, fields: { ...baseline?.fields, ...record.fields } };
}

export const publicContent = cache((kind: ContentKind, slug: string) =>
  readPublicData(async () =>
    (await (await database()).collection<ContentRecord>("content").findOne(kind === "blog" ? blogRouteFilter(slug) : { _id: contentKey(kind, slug) })) ?? undefined,
  undefined),
);

export const publicBlogs = cache(async () => {
  const entries = new Map(blogs.map(blog => [blog.slug.toLowerCase(), blog]));
  const changes = await readPublicData(() => database().then(db => db.collection<ContentRecord>("content").find({ kind: "blog" }).toArray()), []);
  for (const record of changes) {
    const source = blogSourceSlug(record);
    if (source !== record.slug) entries.delete(source);
    if (record.status !== "published") entries.delete(record.slug);
    else entries.set(record.slug, blogView(record.slug, record)!);
  }
  return [...entries.values()];
});

export const publicPages = cache(async () => {
  const entries = new Map(pages.map(page => [page.slug.toLowerCase(), page]));
  const changes = await readPublicData(() => database().then(db => db.collection<ContentRecord>("content")
    .find({ kind: "page" }, { projection: { "fields.content": 0 } }).toArray()), []);
  for (const record of changes) {
    if (record.status !== "published") entries.delete(record.slug);
    else entries.set(record.slug, pageView(record.slug, record)!);
  }
  return [...entries.values()];
});

export const publicNavigation = cache(async () =>
  (await readPublicData(() => database().then(db => db.collection<ContentRecord>("content").find({
    kind: "page", slug: { $ne: "" }, status: "published", "fields.show_in_nav": "true",
  }, { projection: { "fields.content": 0 } }).toArray()), []))
    .sort((a, b) => Number(a.fields.nav_order || 0) - Number(b.fields.nav_order || 0))
    .map(item => ({ href: pageHref("/" + item.slug), label: item.fields.page_name || item.fields.heading || baselineRecord("page", item.slug)?.fields.page_name || item.slug })),
);

export function blogView(slug: string, record?: ContentRecord) {
  const source = record ? blogSourceSlug(record) : slug;
  const b = findBlog(source);
  if (!record) return b;
  if (record.status !== "published") return;
  const f = record.fields;
  return {
    ...b,
    slug: source === record.slug ? b?.slug ?? record.slug : record.slug, id: b?.id ?? "0",
    title: f.title ?? b?.title ?? record.slug, admin_name: f.admin_name ?? b?.admin_name ?? "",
    blog_date: f.blog_date ?? b?.blog_date ?? "",
    description: f.content ?? b?.description ?? "",
    html: f.content === undefined ? b?.html ?? "" : normalizePageLinks(f.content),
    image: f.featured_image ?? b?.image ?? "",
    meta_title: f.meta_title ?? b?.meta_title ?? "",
    meta_description: f.meta_description ?? b?.meta_description ?? "",
    canonical_url: f.canonical_url ?? (source === record.slug ? b?.canonical_url : "") ?? "",
    meta_keywords: f.meta_keywords ?? b?.meta_keywords ?? "",
  } as (typeof blogs)[number];
}

export function pageView(slug: string, record?: ContentRecord) {
  const p = findPage(slug);
  if (!record) return p;
  if (record.status !== "published") return;
  const f = record.fields;
  return {
    ...p,
    slug: p?.slug ?? record.slug, url: p?.url ?? ("/" + record.slug),
    title: f.page_name ?? p?.title ?? record.slug, heading: f.heading ?? p?.heading ?? record.slug,
    group: f.page_group ?? p?.group ?? "general",
    description: f.meta_description ?? p?.description ?? "",
    html: f.content === undefined ? p?.html ?? "" : normalizePageLinks(f.content),
  } as (typeof pages)[number];
}

export function managedCanonical(slug: string, blogQuery: boolean, record?: ContentRecord) {
  return record?.fields.canonical_url ? pageHref(record.fields.canonical_url) : getCanonical(slug, blogQuery);
}

export function managedMetadata(slug: string, blogQuery: boolean, record?: ContentRecord): Metadata {
  const source = record?.kind === "blog" ? blogSourceSlug(record) : slug;
  const moved = record?.kind === "blog" && source !== record.slug;
  const original = moved ? getMetadata(source, Boolean(findPage(source))) : getMetadata(slug, blogQuery);
  if (!record) return original;
  const f = record.fields;
  const result: Metadata = { ...original };
  if (f.meta_title !== undefined || (!findPage(source) && !findBlog(source))) result.title = f.meta_title || f.heading || f.title || original.title;
  if (f.meta_description !== undefined) result.description = f.meta_description || null;
  if (f.meta_keywords !== undefined) result.keywords = f.meta_keywords || null;
  if (f.robots !== undefined) result.robots = f.robots || null;
  if ((moved || f.canonical_url) && original.openGraph) result.openGraph = { ...original.openGraph, url: managedCanonical(slug, blogQuery, record) };
  if (f.og_title !== undefined || f.og_description !== undefined || f.og_image !== undefined) {
    const og = original.openGraph;
    result.openGraph = {
      ...og, title: f.og_title ?? og?.title ?? f.meta_title ?? f.title ?? f.heading,
      description: f.og_description ?? og?.description ?? undefined,
      images: f.og_image === undefined ? og?.images : f.og_image ? [imageSrc(f.og_image)] : [],
      url: managedCanonical(slug, blogQuery, record),
    };
  }
  if (f.custom_head_tags) {
    const metadata: Record<string, string> = {};
    for (const [, name, content] of f.custom_head_tags.matchAll(/<meta\s+name=["']([\w:-]+)["']\s+content=["']([^"']*)["']\s*\/?\s*>/gi)) {
      if (!["description", "robots", "keywords", "viewport", "charset"].includes(name.toLowerCase())) metadata[name] = content;
    }
    result.other = { ...original.other, ...metadata };
  }
  return result;
}

export function managedSchema(slug: string, record?: ContentRecord) {
  const type = record?.fields.schema_type;
  if (!type) return null;
  return { "@context": "https://schema.org", "@type": type, name: record.fields.heading || record.fields.title || findPage(slug)?.heading || slug, url: pageHref(record.fields.canonical_url || siteUrl + "/" + slug) };
}

type PublicContact = typeof contact & { contact_intro_html?: string };

export const publicContact = cache(() => readPublicData<PublicContact>(
  async () => ({ ...contact, ...(await (await database()).collection<{ _id: string; fields: Partial<PublicContact> }>("settings").findOne({ _id: "contact" }))?.fields }),
  contact,
));
