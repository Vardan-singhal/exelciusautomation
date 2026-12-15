export const siteUrl = "https://www.exelciusautomation.com";

const internalPage = /^((?:https?:)?\/\/(?:(?:www\.)?exelciusautomation\.com|exelciusautomation\.vercel\.app))?(\/[a-z0-9_-]+(?:\.\d[a-z0-9_-]*)*(?:\.(?:php|html))?)\/?([?#].*)?$/i;

export function pageHref(href: string) {
  const match = internalPage.exec(href);
  if (!match) return href;

  const [, origin = "", pathname, suffix = ""] = match;
  return (origin ? siteUrl : "") + pathname.toLowerCase() + suffix;
}

export function normalizePageLinks(html: string) {
  return html.replace(/<a(?=\s)(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, (anchor) =>
    anchor.replace(/(\s+href\s*=\s*)(["'])(.*?)\2/i, (_, attribute, quote, href: string) =>
      attribute + quote + pageHref(href) + quote,
    ),
  );
}
