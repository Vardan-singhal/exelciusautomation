"use client";
import { useEffect, useRef, useState } from "react";
import Image from "./SiteImage";
import Link from "next/link";
import { EnquiryButton } from "./EnquiryProvider";
import { ChevronDown, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import CategoryNavigation from "./CategoryNavigation";
export default function Header({ extraLinks = [] }: { extraLinks?: { href: string; label: string }[] }) {
  const [mobile, setMobile] = useState(false),
    [mega, setMega] = useState<"closed" | "hover" | "click">("closed");
  const solutionsOpen = mega !== "closed";
  const path = usePathname();
  const ref = useRef<HTMLElement>(null);
  const solutionsTrigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (path !== "/" || !ref.current) return;
    const header = ref.current;
    const updateHeight = () => {
      document.body.style.setProperty("--home-header-offset", `${header.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    updateHeight();
    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--home-header-offset");
    };
  }, [path]);
  useEffect(() => {
    setMobile(false);
    setMega("closed");
  }, [path]);
  useEffect(() => {
    if (!mobile) return;
    const header = ref.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = header?.querySelector<HTMLAnchorElement>(".main-nav > a");
    first?.focus({ preventScroll: true });
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !header) return;
      const items = [...header.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select')].filter(element => element.getClientRects().length && !element.closest('[hidden]'));
      if (!items.length) return;
      const firstItem = items[0], lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener("keydown", trapFocus);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", trapFocus); mobileTrigger.current?.focus({ preventScroll: true }); };
  }, [mobile]);
  useEffect(() => {
    function dismiss(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setMega("closed");
    }
    document.addEventListener("click", dismiss);
    return () => document.removeEventListener("click", dismiss);
  }, []);
  return (
    <header
      className="header"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (solutionsOpen) solutionsTrigger.current?.focus();
          else if (mobile) mobileTrigger.current?.focus();
          setMobile(false);
          setMega("closed");
        }
      }}
    >
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Exelcius Automation home">
          <Image
            src="/logo/white-logo-tm.webp"
            alt="Exelcius Automation Logo"
            width={106}
            height={76}
            priority
          />
        </Link>
        <nav
          id="primary-navigation"
          className={mobile ? "main-nav is-open" : "main-nav"}
          aria-label="Main navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              setMobile(false);
              setMega("closed");
            }
          }}
        >
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>
            Home
          </Link>
          <Link href="/about-us">About Us</Link>
          <div
            className="solutions-nav"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && window.matchMedia("(width > 1000px)").matches) {
                setMega((current) => current === "closed" ? "hover" : current);
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                setMega((current) => current === "hover" ? "closed" : current);
              }
            }}
          >
            <button
              ref={solutionsTrigger}
              aria-expanded={solutionsOpen}
              aria-controls="solutions-menu"
              onClick={() => setMega((current) => current === "click" ? "closed" : "click")}
            >
              Solutions <ChevronDown size={14} />
            </button>
            <div id="solutions-menu" className="mega" hidden={!solutionsOpen}>
              <div>
                <span className="eyebrow">CONNECTED CAPABILITIES</span>
                <p className="display-h3 mega-title">Engineering for the whole system.</p>
                <p>
                  From field devices to control rooms. From power to
                  performance.
                </p>
              </div>
              <CategoryNavigation />
            </div>
          </div>
          <Link href="/gallery?view=projects">Projects</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/blogs">Blogs</Link>
          <Link href="/contact">Contact</Link>
          {extraLinks.filter(link => !["/about-us", "/gallery", "/blogs", "/contact"].includes(link.href)).map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <EnquiryButton className="button header-cta">
          Discuss Your Project
        </EnquiryButton>
        <button
          ref={mobileTrigger}
          className="menu-toggle"
          aria-controls="primary-navigation"
          aria-label={mobile ? "Close navigation" : "Open navigation"}
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
