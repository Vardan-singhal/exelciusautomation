"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "./SiteImage";

type ProjectPreview = { id:string; name:string; category:string; image:string; description:string };

export default function HomeProjectCarousel({ items }: { items:ProjectPreview[] }) {
  const track = useRef<HTMLDivElement>(null);
  const pointer = useRef<{x:number;left:number}|null>(null);
  const dragged = useRef(false);
  const [progress,setProgress] = useState(0);
  const move = (direction:number) => {
    const element=track.current;
    element?.scrollBy({left:direction*element.clientWidth*.75,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  return <div className="portfolio-showcase">
    <div className="portfolio-toolbar"><div className="gallery-navigation">
      <button type="button" aria-label="Previous project" disabled={progress<=.001} onClick={()=>move(-1)}><ChevronLeft size={20}/></button>
      <button type="button" aria-label="Next project" disabled={progress>=.999} onClick={()=>move(1)}><ChevronRight size={20}/></button>
    </div></div>
    <div className="featured-project-track" ref={track} tabIndex={0} role="region" aria-label="Featured projects; use arrow keys, drag or swipe"
      onPointerDown={event=>{if(event.pointerType==='mouse'&&event.button===0){dragged.current=false;pointer.current={x:event.clientX,left:event.currentTarget.scrollLeft};}}}
      onPointerMove={event=>{
        if(!pointer.current||event.buttons!==1)return;
        const delta=event.clientX-pointer.current.x;
        if(Math.abs(delta)<8&&!dragged.current)return;
        dragged.current=true;event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.classList.add('is-dragging');event.currentTarget.scrollLeft=pointer.current.left-delta;
      }}
      onPointerUp={event=>{pointer.current=null;event.currentTarget.classList.remove('is-dragging');}}
      onPointerCancel={event=>{pointer.current=null;event.currentTarget.classList.remove('is-dragging');}}
      onDragStart={event=>event.preventDefault()}
      onClickCapture={event=>{if(dragged.current){event.preventDefault();dragged.current=false;}}}
      onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}}}
      onScroll={event=>{const element=event.currentTarget;const total=element.scrollWidth-element.clientWidth;setProgress(total>0?element.scrollLeft/total:1);}}
    >{items.map(project=><article key={project.id}>
      <div className="featured-project-image"><Image src={project.image} alt="" fill sizes="(max-width:760px) 88vw,42vw"/></div>
      <div className="featured-project-copy"><span className="eyebrow">{project.category}</span><p className="display-h3">{project.name}</p><p>{project.description}</p><Link href={'/gallery?project='+project.id} className="text-link">View Project</Link></div>
    </article>)}</div>
    <div className="portfolio-progress" aria-hidden="true"><span style={{transform:`scaleX(${Math.max(.08,progress)})`}}/></div>
  </div>;
}
