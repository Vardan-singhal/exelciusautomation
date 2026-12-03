"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function SolutionReveal({ children, variant }: { children: ReactNode; variant: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.animate([{ opacity: 0.35, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 480, easing: "ease-out" });
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    ref.current.querySelectorAll("[data-solution-reveal]").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`solutions-page solutions-variant-${variant}`}>{children}</div>;
}
