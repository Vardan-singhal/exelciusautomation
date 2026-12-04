"use client";

import { useEffect, useRef } from "react";
import { Cable, Factory, Lightbulb, Route, Sun, Waypoints } from "lucide-react";
import "./AboutTimeline.css";

const milestones = [
  { year: "2021", title: "Highway Solutions", icon: Route,
    description: "Connecting roadside equipment, traffic monitoring and control systems to support safer, better-managed highways. Engineering that brings visibility and coordination to the road ahead.",
    tags: ["Traffic monitoring", "Roadside systems", "Control integration"] },
  { year: "2022", title: "Industrial Automation", icon: Factory,
    description: "Bringing machines and processes together through PLC, HMI, SCADA and drive systems. From programming to commissioning, the focus is reliable control and clearer operational insight.",
    tags: ["PLC & SCADA", "Drive systems", "Commissioning"] },
  { year: "2023", title: "Electrical Engineering", icon: Cable,
    description: "Building the power backbone of industrial and infrastructure installations. Engineered panels, distribution systems and electrical integration support dependable operation from the incoming supply to the equipment.",
    tags: ["PCC & MCC panels", "Power distribution", "Electrical integration"] },
  { year: "2024", title: "Tunnel Automation", icon: Waypoints,
    description: "Coordinating ventilation, lighting, traffic signals and monitoring through integrated tunnel control. Connected SCADA supervision helps operators assess conditions and manage essential systems from the control room.",
    tags: ["Ventilation control", "Traffic & safety", "SCADA supervision"] },
  { year: "2025", title: "Highway Solar Solutions", icon: Sun,
    description: "Taking solar power to roadside infrastructure with panels, battery storage and intelligent charging. Integrated energy systems support remote monitoring and highway equipment where dependable power matters.",
    tags: ["Solar generation", "Battery storage", "Remote infrastructure"] },
  { year: "2026", title: "Highway Lighting / Highway Solar Lighting", icon: Lightbulb,
    description: "Extending the focus to highway illumination through electrical and solar lighting solutions. Bringing together lighting equipment, power systems and site installation for better visibility along the journey.",
    tags: ["Highway illumination", "Solar lighting", "Site installation"] },
];

export default function AboutTimeline() {
  const timeline = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = timeline.current;
    if (!list) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    let frame = 0;
    const update = () => {
      const bounds = list.getBoundingClientRect();
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (window.innerHeight * .7 - bounds.top) / bounds.height));
      list.style.setProperty("--timeline-progress", String(progress));
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.setAttribute("data-reached", "true");
        const card = entry.target.querySelector(".about-milestone-card");
        if (card && !motion.matches) {
          const animation = card.animate([
            { opacity: .25, transform: "translateY(24px)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" });
          animations.add(animation);
          void animation.finished.finally(() => animations.delete(animation)).catch(() => {});
        }
      });
    }, { threshold: .25, rootMargin: "0px 0px -10% 0px" });
    list.querySelectorAll("li").forEach(item => observer.observe(item));
    const onMotionChange = () => {
      if (motion.matches) animations.forEach(animation => animation.finish());
      onScroll();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    motion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      motion.removeEventListener("change", onMotionChange);
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
    };
  }, []);

  return (
    <section className="section about-journey" aria-labelledby="about-journey-heading">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">OUR JOURNEY</span>
          <h2 className="section-title" id="about-journey-heading">One vision. New possibilities, every year.</h2>
          <p>From highway systems to intelligent lighting, each chapter connects another part of the infrastructure around us.</p>
          <span className="about-journey-range">2021 <span aria-hidden="true">—</span> 2026</span>
        </div>
        <ol className="about-timeline" ref={timeline}>
          {milestones.map((milestone, index) => (
            <li key={milestone.year}>
              <time className="about-milestone-year" dateTime={milestone.year}>{milestone.year}</time>
              <span className="about-milestone-node" aria-hidden="true"><milestone.icon size={20} /></span>
              <div className="about-milestone-card">
                <div className="about-milestone-topline">
                  <span>CHAPTER {String(index + 1).padStart(2, "0")}</span>
                  <milestone.icon size={26} aria-hidden="true" />
                </div>
                <h3>{milestone.title}</h3>
                <p>{milestone.description}</p>
                <div className="about-milestone-tags">{milestone.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
