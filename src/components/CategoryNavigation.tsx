"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { solutions } from "@/data/site";

export default function CategoryNavigation() {
  const pathname = usePathname().replace(/\.php$/, "").toLowerCase();
  return (
    <div className="solution-menu-items">
      {solutions.map(solution => (
        <div key={solution.href} className="solution-menu-group">
          <div className="solution-menu-label">
            <Link href={solution.href} aria-current={pathname === solution.href.toLowerCase() ? "page" : undefined}>
              <strong>{solution.title}</strong><span>{solution.short}</span>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
