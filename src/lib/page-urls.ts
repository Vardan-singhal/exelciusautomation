export const siteUrl = "https://www.exelciusautomation.com";

const internalPage = /^((?:https?:)?\/\/((?:www\.)?exelciusautomation\.com|exelciusautomation\.vercel\.app))?(\/(?:[a-z0-9_-]+(?:\.\d[a-z0-9_-]*)*(?:\.(?:php|html))?\/?)?)([?#].*)?$/i;

const batteryManufacturersPath = "/Lithium-Ion-battery-manufacturers-in-India";

export function canonicalPagePath(pathname: string) {
  const lower = pathname.toLowerCase();
  return lower === batteryManufacturersPath.toLowerCase() ? batteryManufacturersPath : lower;
}

export function pageHref(href: string) {
  const match = internalPage.exec(href);
  if (!match) return href;

  const [, origin = "", host = "", pathname, suffix = ""] = match;
  const pageOrigin = host.toLowerCase().endsWith(".com") ? siteUrl : origin;
  const pagePath = canonicalPagePath(pathname.replace(/\/$/, "") || "/");
  return pageOrigin + pagePath + suffix;
}

export function normalizePageLinks(html: string) {
  return html.replace(/<a(?=\s)(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, (anchor) =>
    anchor.replace(/(\s+href\s*=\s*)(["'])(.*?)\2/i, (_, attribute, quote, href: string) =>
      attribute + quote + pageHref(href) + quote,
    ),
  );
}
