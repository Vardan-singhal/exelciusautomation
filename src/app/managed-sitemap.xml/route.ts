import { readFile } from "node:fs/promises";
import path from "node:path";
import { database, readPublicData } from "@/lib/admin/db";
import { findPage } from "@/lib/content";
import type { ContentRecord } from "@/lib/admin/models";
import { siteUrl } from "@/lib/page-urls";

const xmlEscape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function GET() {
  let xml = await readFile(path.join(process.cwd(), "public", "sitemap.xml"), "utf8");
  const records = await readPublicData(
    () => database().then(db => db.collection<ContentRecord>("content").find({}).toArray()), [],
  );
  if (records.length) {
    const bySlug = new Map<string, ContentRecord>();
    const redirectedSlugs = new Set<string>();
    for (const record of records) {
      if (record.kind === "page" || (!bySlug.has(record.slug) && !findPage(record.slug))) bySlug.set(record.slug, record);
      if (record.kind === "blog" && Array.isArray(record.routeKey)) {
        for (const slug of record.routeKey) {
          if (slug !== record.slug) redirectedSlugs.add(slug);
        }
      }
    }
    const existing = new Set<string>();
    let lastEntry = "";
    xml = xml.replace(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/gi, entry => {
      const location = /<loc>\s*([^<]+)\s*<\/loc>/i.exec(entry)?.[1];
      if (!location) return entry;
      try {
        const url = new URL(location);
        const slug = decodeURIComponent(url.pathname).replace(/^\/|\/$/g, "").toLowerCase();
        const blogSlug = slug === "blog" || slug === "blog.php" ? url.searchParams.get("slug")?.toLowerCase() : undefined;
        if (redirectedSlugs.has(blogSlug ?? slug) && (blogSlug || !findPage(slug))) return "";
        const record = bySlug.get(slug);
        if (record && (record.status !== "published" || record.fields.robots?.includes("noindex"))) return "";
        existing.add(slug);
        if (url.href === siteUrl + "/tunnel-automation") {
          lastEntry = entry + "\n";
          return "";
        }
      } catch { /* Preserve source entries that cannot be parsed. */ }
      return entry;
    });
    const extra = [...bySlug.values()].filter(record => record.status === "published" && record.slug && !existing.has(record.slug))
      .filter(record => !record.fields.robots?.includes("noindex"))
      .map(record => "  <url><loc>" + xmlEscape(siteUrl + "/" + record.slug) + "</loc></url>\n").join("");
    xml = xml.replace(/<\/urlset>/i, extra + lastEntry + "</urlset>");
  }
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
