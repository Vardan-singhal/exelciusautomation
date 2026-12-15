"use client";

import { usePathname } from "next/navigation";
import EnquiryProvider from "./EnquiryProvider";

export default function SiteFrame({ header, footer, scroll, children, enquiry }: {
  header: React.ReactNode; footer: React.ReactNode; scroll: React.ReactNode; children: React.ReactNode;
  enquiry: { email: string; whatsapp: string; online: boolean };
}) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return children;
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <EnquiryProvider enquiry={enquiry}>
      {header}
      <main id="main-content">{children}</main>
      {scroll}
      {footer}
    </EnquiryProvider>
  </>;
}
