import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import Header from "@/components/Header";
import SiteFrame from "@/components/SiteFrame";
import NavigationScroll from "@/components/NavigationScroll";
import { imageSrc } from "@/lib/image-urls.mjs";
import { siteUrl } from "@/lib/page-urls";
import { Footer } from "@/components/Common";
import { publicContact, publicNavigation } from "@/lib/admin/content";
import { databaseConfigured } from "@/lib/admin/db";
import { enquiryWhatsApp } from "@/lib/enquiry";
import "./brand-theme.css";
import "./globals.css";
import "@/components/SourceHeadings.css";
import "@/components/CategoryNavigation.css";
import "./alignment.css";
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
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [contact, extraLinks] = await Promise.all([publicContact(), publicNavigation()]);
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={roboto.variable}>
        <SiteFrame header={<Header extraLinks={extraLinks} />} footer={<Footer />}
          scroll={<Suspense fallback={null}><NavigationScroll /></Suspense>}
          enquiry={{ email: contact.email_sales, whatsapp: enquiryWhatsApp(contact.whatsapp_number), online: databaseConfigured() }}>
          {children}
        </SiteFrame>
      </body>
    </html>
  );
}
