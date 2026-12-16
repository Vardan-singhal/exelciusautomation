import { Suspense } from "react";
import Header from "@/components/Header";
import SiteFrame from "@/components/SiteFrame";
import NavigationScroll from "@/components/NavigationScroll";
import { Footer } from "@/components/Common";
import { publicContact, publicNavigation } from "@/lib/admin/content";
import { databaseConfigured } from "@/lib/admin/db";
import { enquiryWhatsApp } from "@/lib/enquiry";
import "../brand-theme.css";
import "../globals.css";
import "@/components/SourceHeadings.css";
import "@/components/CategoryNavigation.css";
import "../alignment.css";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [contact, extraLinks] = await Promise.all([publicContact(), publicNavigation()]);
  return (
    <SiteFrame header={<Header extraLinks={extraLinks} />} footer={<Footer />}
      scroll={<Suspense fallback={null}><NavigationScroll /></Suspense>}
      enquiry={{ email: contact.email_sales, whatsapp: enquiryWhatsApp(contact.whatsapp_number), online: databaseConfigured() }}>
      {children}
    </SiteFrame>
  );
}
