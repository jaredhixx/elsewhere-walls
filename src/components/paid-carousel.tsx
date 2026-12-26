"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { paidCollection } from "@/lib/paid-collection";

export default function PaidCarousel(){
 const track=useRef<HTMLDivElement>(null),[index,setIndex]=useState(0);
 const wallpapers=paidCollection.wallpapers;
 const go=(i:number)=>{if(track.current)track.current.scrollTo({left:i*track.current.clientWidth,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
 return <section aria-label="Dark Fantasy Space wallpaper previews" aria-roledescription="carousel" className="wallpaper-carousel" style={{width:"100%",maxWidth:"360px",marginInline:"auto"}}>
 <div className="carousel-toolbar"><p className="carousel-label">Preview the collection</p><div className="carousel-controls"><span className="carousel-counter">{String(index+1).padStart(2,"0")} / 09</span><button type="button" aria-label="Previous wallpaper" aria-controls="paid-wallpaper-slides" disabled={index===0} onClick={()=>go(index-1)} className="carousel-arrow">←</button><button type="button" aria-label="Next wallpaper" aria-controls="paid-wallpaper-slides" disabled={index===wallpapers.length-1} onClick={()=>go(index+1)} className="carousel-arrow">→</button></div></div>
 <div ref={track} id="paid-wallpaper-slides" tabIndex={0} aria-label="Swipe or use the arrows to explore nine wallpapers" onScroll={()=>{if(track.current?.clientWidth)setIndex(Math.max(0,Math.min(wallpapers.length-1,Math.round(track.current.scrollLeft/track.current.clientWidth))))}} style={{position:"relative",display:"flex",gap:0,width:"100%",overflowX:"auto",overscrollBehaviorX:"contain",scrollSnapType:"x mandatory",scrollbarWidth:"none"}}>
 {wallpapers.map((w,i)=><figure key={w.id} className="carousel-slide" role="group" aria-roledescription="slide" aria-label={(i+1)+" of "+wallpapers.length+": "+w.title} style={{flex:"0 0 100%",width:"100%",minWidth:0,scrollSnapAlign:"start",scrollSnapStop:"always"}}><div className="carousel-image"><Image src={"/artwork/dark-fantasy-space/"+w.id+".webp"} width={420} height={747} alt={w.alt} sizes="(max-width:395px) calc(100vw - 36px), 360px" loading={i===0?"eager":"lazy"}/></div><figcaption className="carousel-caption"><h3>{w.title}</h3><span className="preview-note">Preview</span></figcaption></figure>)}
 </div><p className="carousel-hint">Swipe to explore · Nine original wallpapers</p>
 </section>
}
