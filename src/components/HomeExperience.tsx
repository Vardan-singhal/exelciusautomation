"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "./SiteImage";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { certificates } from "@/data/home-credentials.json";

// Enhances existing server-rendered content; no text is gated by this lifecycle.
export default function HomeExperience() {
  const progress = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(false);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-experience");
    if (!root) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 1001px)");
    const tokens = getComputedStyle(root);
    const tokenNumber = (name:string, fallback:number) => parseFloat(tokens.getPropertyValue(name)) || fallback;
    const duration = tokenNumber('--ex-duration-reveal',600);
    const imageDuration = tokenNumber('--ex-duration-image',800);
    const stagger = tokenNumber('--ex-stagger',70);
    const distance = tokenNumber('--ex-reveal-distance',18);
    const easing = tokens.getPropertyValue('--ex-ease').trim() || 'cubic-bezier(.2,.7,.2,1)';
    let frame = 0;
    const update = () => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      progress.current?.style.setProperty("--progress", String(distance > 0 ? scrollY / distance : 0));
      document.body.classList.toggle("home-scrolled", scrollY > 40);
      setTop(scrollY > innerHeight);
      if (!motion.matches && desktop.matches) root.style.setProperty("--hero-parallax", `${Math.min(scrollY * .13, 110)}px`);
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, {passive:true});
    addEventListener("resize", onScroll);
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (motion.matches) return;
      const element = entry.target as HTMLElement;
      const image = element.matches(".about-photo,.solution-image,.featured-project-image");
      const siblings = [...(element.parentElement?.children || [])];
      const delay = element.matches('.section-heading,.about-photo') ? 0 : Math.max(0,Math.min(siblings.indexOf(element), 3)) * stagger;
      const animation = element.animate(image ? [
        {clipPath:"inset(0 12% 0 0)"}, {clipPath:"inset(0)"}
      ] : [{opacity:.4, transform:`translateY(${distance}px)`}, {opacity:1, transform:"translateY(0)"}], {duration:image ? imageDuration : duration, delay, easing});
      animations.add(animation);
      void animation.finished.then(() => animations.delete(animation)).catch(() => {});
    }), {threshold:.12});
    root.querySelectorAll(".section-heading,.services-overview-card,.about-photo,.solution-image,.featured-project-image,.blog-card,.home-certificate").forEach(el => observer.observe(el));
    const marquees = [...root.querySelectorAll<HTMLElement>('.home-client-track')];
    const marqueeObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      (entry.target as HTMLElement).style.animationPlayState = entry.isIntersecting ? '' : 'paused';
    }));
    marquees.forEach(el => marqueeObserver.observe(el));
    const pauseMotion = () => { if (motion.matches) animations.forEach(animation => animation.finish()); };
    motion.addEventListener("change", pauseMotion);
    return () => {
      removeEventListener("scroll",onScroll); removeEventListener("resize",onScroll);
      motion.removeEventListener("change",pauseMotion);
      cancelAnimationFrame(frame); observer.disconnect(); marqueeObserver.disconnect();
      animations.forEach(animation => animation.cancel()); document.body.classList.remove("home-scrolled");
    };
  }, []);
  return <>
    <div className="home-scroll-progress" ref={progress} aria-hidden="true" />
    <button className={`home-back-top${top ? " visible" : ""}`} type="button" tabIndex={top ? 0 : -1} aria-label="Back to top" onClick={() => {window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});}}>↑</button>
  </>;
}

export function IndustryAutoSlider({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    // Include the existing arrows and industry selectors in the interaction area.
    const region = element.closest<HTMLElement>('.industries-section') || element;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, lastTime = 0, position = element.scrollLeft;
    let direction = 1, maximum = 0, visible = false;
    let hovered = region.matches(':hover'), focused = false, touching = false;
    let resumeAfter = 0;

    const measure = () => { maximum = Math.max(0, element.scrollWidth - element.clientWidth); };
    const resume = () => { position = element.scrollLeft; lastTime = 0; };
    const enter = () => { hovered = true; };
    const leave = () => { hovered = false; resume(); };
    const focusIn = (event: FocusEvent) => {
      focused = (event.target as HTMLElement).matches(':focus-visible');
    };
    const focusOut = (event: FocusEvent) => {
      if (!region.contains(event.relatedTarget as Node | null)) { focused = false; resume(); }
    };
    const pointerDown = (event: PointerEvent) => { if (event.pointerType !== 'mouse') touching = true; };
    const pointerUp = () => { if (!touching) return; touching = false; resumeAfter = performance.now() + 1800; resume(); };
    const wheel = () => { resumeAfter = performance.now() + 1800; resume(); };
    const visibility = () => { resume(); };
    const animate = (time: number) => {
      const elapsed = lastTime ? Math.min(time - lastTime, 50) : 0;
      lastTime = time;
      if (!hovered && !focused && !touching && visible && !document.hidden && !motion.matches && time >= resumeAfter && maximum > 0) {
        // Sync with arrow navigation, native swipes and scrollbar adjustments.
        if (Math.abs(element.scrollLeft - position) > 2) position = element.scrollLeft;
        position += direction * elapsed * .032;
        if (position >= maximum) { position = maximum; direction = -1; }
        else if (position <= 0) { position = 0; direction = 1; }
        element.scrollLeft = position;
      } else {
        position = element.scrollLeft;
      }
      frame = requestAnimationFrame(animate);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    if (element.firstElementChild) resize.observe(element.firstElementChild);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    observer.observe(element);
    region.addEventListener('mouseenter', enter);
    region.addEventListener('mouseleave', leave);
    region.addEventListener('focusin', focusIn);
    region.addEventListener('focusout', focusOut);
    region.addEventListener('pointerdown', pointerDown);
    window.addEventListener('pointerup', pointerUp);
    window.addEventListener('pointercancel', pointerUp);
    element.addEventListener('wheel', wheel, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', resume);
    measure();
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect();
      region.removeEventListener('mouseenter', enter);
      region.removeEventListener('mouseleave', leave);
      region.removeEventListener('focusin', focusIn);
      region.removeEventListener('focusout', focusOut);
      region.removeEventListener('pointerdown', pointerDown);
      window.removeEventListener('pointerup', pointerUp);
      window.removeEventListener('pointercancel', pointerUp);
      element.removeEventListener('wheel', wheel);
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', resume);
    };
  }, []);

  return <div ref={viewport} className="source-industry-viewport industry-auto-slider" tabIndex={0} aria-label="Industries carousel; hover or focus to pause">{children}</div>;
}

type ViewerItem = {src:string; label:string; href?:string};
function ImageViewer({items,index,setIndex}:{items:ViewerItem[];index:number|null;setIndex:(value:number|null)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom,setZoom] = useState(false);
  const touch = useRef(0);
  const isOpen = index !== null;
  useEffect(()=>{setZoom(false);},[index]);
  useEffect(()=>{
    if (!isOpen || !dialog.current) return;
    const element = dialog.current, previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    element.showModal(); document.body.style.overflow='hidden';
    return ()=>{element.close();document.body.style.overflow=overflow;previous?.focus();};
  },[isOpen]);
  const move = (direction:number)=>setIndex(((index ?? 0)+direction+items.length)%items.length);
  return <dialog className="engineering-viewer" ref={dialog} aria-label="Image viewer" onClose={()=>setIndex(null)} onClick={e=>{if(e.target===e.currentTarget)setIndex(null);}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}}}>
    {index !== null && <><div className="viewer-toolbar"><span>{items[index].label} · {index+1} / {items.length}</span><button type="button" aria-label={zoom?'Zoom out':'Zoom in'} onClick={()=>setZoom(v=>!v)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>{items[index].href && <a href={items[index].href} target="_blank" rel="noopener noreferrer">Open PDF</a>}<button type="button" aria-label="Close viewer" onClick={()=>setIndex(null)}><X/></button></div>
    <div className={`viewer-image${zoom?' zoomed':''}`} onTouchStart={e=>{touch.current=e.touches[0].clientX;}} onTouchEnd={e=>{const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>60)move(delta<0?1:-1);}}><Image src={items[index].src} alt={items[index].label} width={1600} height={1100}/></div>
    <div className="viewer-controls"><button type="button" onClick={()=>move(-1)}><ChevronLeft/>Previous</button><button type="button" onClick={()=>move(1)}>Next<ChevronRight/></button></div></>}
  </dialog>;
}
export function CertificatePreview({index:certificateIndex}:{index:number}) {
  const [index,setIndex]=useState<number|null>(null);
  return <><button className="certificate-preview" type="button" aria-label={`Preview ${certificates[certificateIndex].alt}`} onClick={()=>setIndex(certificateIndex)}>Preview</button><ImageViewer items={certificates.map(c=>({src:c.src,label:c.alt,href:c.href}))} index={index} setIndex={setIndex}/></>;
}

export function ScrollControls({selector,label}:{selector:string;label:string}) {
  const move=(direction:number)=>{
    const target=document.querySelector<HTMLElement>(`.home-experience ${selector}`);
    if(!target)return;
    target.scrollBy({left:target.clientWidth*.8*direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  return <div className="content-scroll-controls"><span className="mono">{label}</span><button type="button" aria-label={`Previous ${label}`} onClick={()=>move(-1)}><ChevronLeft size={19}/></button><button type="button" aria-label={`Next ${label}`} onClick={()=>move(1)}><ChevronRight size={19}/></button></div>;
}

