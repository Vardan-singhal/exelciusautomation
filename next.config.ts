import type { NextConfig } from "next";
import { siteUrl } from "./src/lib/page-urls";

const config: NextConfig = {
  trailingSlash: false,
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "exelciusautomation\\.com" }],
        destination: siteUrl + "/:path*",
        permanent: true,
      },
      { source: "/index.php", destination: "/", statusCode: 301 },
      { source: "/:path+/", destination: "/:path+", statusCode: 301 },
      {
        source: "/blog",
        destination: "/blogs",
        statusCode: 302,
        missing: [{ type: "query", key: "slug" }],
      },
    ];
  },
  images: { formats: ["image/webp"], unoptimized: true },
  async rewrites() {
    const assets = [
      {
        source: "/images/certificate/3.pdf",
        destination: "/images/certificate/certificate3.pdf",
      },
      {
        // Capture literal filenames, including spaces and parentheses.
        source:
          "/:imagePath((?:images|profile|admin)/.*\\.(?:png|jpe?g|avif|gif|svg|ico|bmp|tiff?))",
        destination: "/:imagePath.webp",
      },
    ];
    return {
      beforeFiles: [{ source: "/sitemap.xml", destination: "/managed-sitemap.xml" }],
      afterFiles: assets,
      fallback: [],
    };
  },
};
export default config;
