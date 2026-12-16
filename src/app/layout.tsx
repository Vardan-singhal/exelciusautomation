import type { Metadata } from "next";
import localFont from "next/font/local";
import { imageSrc } from "@/lib/image-urls.mjs";
import { siteUrl } from "@/lib/page-urls";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: { url: imageSrc("/images/favicon.ico"), type: "image/webp" } },
};
const roboto = localFont({
  src: "../assets/roboto-latin.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-roboto",
});
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={roboto.variable}>{children}</body>
    </html>
  );
}
