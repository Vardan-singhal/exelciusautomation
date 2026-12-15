import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "./lib/page-urls";

const alternateHosts = new Set(["exelciusautomation.com", "exelciusautomation.vercel.app"]);

export function proxy(request: NextRequest) {
  const target = request.nextUrl.clone();
  let pathname: string;
  try {
    pathname = decodeURIComponent(target.pathname);
  } catch {
    return NextResponse.next();
  }

  // Public pages use one path segment. Preserve case-sensitive asset and API URLs.
  const isPage = pathname === "/" || /^\/[a-z0-9_-]+(?:\.\d[a-z0-9_-]*)*(?:\.(?:php|html))?\/?$/i.test(pathname);
  if (!isPage || /^\/(?:api|_next)(?:\/|$)/i.test(pathname)) {
    return NextResponse.next();
  }

  target.pathname = pathname.toLowerCase();
  if (/^\/blog\.php\/?$/.test(target.pathname) && target.searchParams.has("slug")) {
    return NextResponse.next();
  }
  const host = (request.headers.get("host") ?? target.hostname).toLowerCase().replace(/:\d+$/, "");
  // Enable only after the www domain serves this deployment.
  const useWww = process.env.REDIRECT_TO_WWW === "true" && alternateHosts.has(host);
  if (pathname === "/blog.php") {
    target.pathname = "/blogs";
    return NextResponse.redirect(useWww ? new URL(target.pathname + target.search, siteUrl) : target, 302);
  }
  if (/^\/(?:blog|page)(?:\.php)?\/?$/.test(target.pathname)) {
    const slug = target.searchParams.get("slug");
    if (slug) target.searchParams.set("slug", slug.toLowerCase());
  }

  if (useWww) {
    return NextResponse.redirect(new URL(target.pathname + target.search, siteUrl), 308);
  }
  return target.href !== request.nextUrl.href
    ? NextResponse.redirect(target, 308)
    : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|images|profile|admin|videos|fonts).*)"],
};
