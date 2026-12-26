"use client";
import Image from "next/image";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {paidCollection} from "@/lib/paid-collection";
import {premiumEvent} from "@/lib/premium-analytics";

export default function PaidCarousel({children}:{children:ReactNode}){
 const track=useRef<HTMLDivElement>(null);
 const section=useRef<HTMLDivElement>(null);
 const seen=useRef(false);
 const indexRef=useRef(0);
 const commanded=useRef<number|null>(null);
 const [index,setIndex]=useState(0);
 const [phonePreview,setPhonePreview]=useState(true);
 const wallpapers=paidCollection.wallpapers;
 useEffect(()=>{
  const node=section.current;
  if(!node||!("IntersectionObserver" in window))return;
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)&&!seen.current){
    seen.current=true;premiumEvent("premium_impression");observer.disconnect();
   }
  },{threshold:0.15});
  observer.observe(node);return()=>observer.disconnect();
 },[]);
 const go=(i:number,method:"arrow"|"thumbnail"|"keyboard")=>{
  if(!track.current||i===indexRef.current||i<0||i>=wallpapers.length)return;
  commanded.current=i;premiumEvent("premium_gallery",{method});
  track.current.scrollTo({left:i*track.current.clientWidth,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 };
 const onScroll=()=>{
  const node=track.current;if(!node?.clientWidth)return;
  const next=Math.max(0,Math.min(wallpapers.length-1,Math.round(node.scrollLeft/node.clientWidth)));
  if(next===indexRef.current)return;
  indexRef.current=next;setIndex(next);
  if(commanded.current===null)premiumEvent("premium_gallery",{method:"swipe"});
  else if(commanded.current===next)commanded.current=null;
 };
 return <div ref={section} className="paid-feature paid-feature-conversion">
  <section aria-label="Dark Fantasy Space wallpaper previews" aria-roledescription="carousel" className="wallpaper-carousel paid-preview">
   <div className="carousel-toolbar"><button type="button" className="phone-preview-toggle" aria-label="Show illustrative phone lock-screen preview" aria-pressed={phonePreview} onClick={()=>setPhonePreview(v=>!v)}>{phonePreview?"Phone":"Art"}</button><div className="carousel-controls"><span aria-live="polite" className="carousel-counter">{String(index+1).padStart(2,"0")} / 09</span></div></div>
   <div ref={track} id="paid-wallpaper-slides" tabIndex={0} aria-label="Swipe or use the arrows to explore nine wallpapers" onPointerDown={()=>{commanded.current=null}} onScroll={onScroll} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(indexRef.current+(e.key==="ArrowRight"?1:-1),"keyboard")}}} className="paid-slide-track">
    {wallpapers.map((w,i)=><figure key={w.id} className="carousel-slide" role="group" aria-roledescription="slide" aria-label={(i+1)+" of "+wallpapers.length+": "+w.title}><div className={"carousel-image"+(phonePreview?" phone-preview-art":"")}><Image src={"/artwork/dark-fantasy-space/"+w.id+".webp"} width={420} height={747} alt={w.alt} sizes="(max-width:767px) 42vw, 360px" loading={i===0?"eager":"lazy"}/>{phonePreview&&<div className="phone-preview-overlay" aria-hidden="true"><span>9:41</span></div>}</div><figcaption className="carousel-caption"><h3>{w.title}</h3><span className="preview-note">{phonePreview?"Illustrative phone preview":"Watermarked art preview"}</span></figcaption></figure>)}
   </div>
   <div className="paid-arrow-row"><button type="button" aria-label="Previous wallpaper" aria-controls="paid-wallpaper-slides" disabled={index===0} onClick={()=>go(index-1,"arrow")} className="carousel-arrow">&#8592;</button><span>Swipe to explore</span><button type="button" aria-label="Next wallpaper" aria-controls="paid-wallpaper-slides" disabled={index===wallpapers.length-1} onClick={()=>go(index+1,"arrow")} className="carousel-arrow">&#8594;</button></div>
  </section>
  {children}
  <section className="paid-thumbnail-panel" aria-label="All nine wallpaper previews"><p className="eyebrow">All nine wallpapers</p><div className="paid-thumbnails">
   {wallpapers.map((w,i)=><button type="button" key={w.id} className="paid-thumb" aria-label={"Show wallpaper "+(i+1)+": "+w.title} aria-pressed={index===i} aria-controls="paid-wallpaper-slides" onClick={()=>go(i,"thumbnail")}><Image src={"/artwork/dark-fantasy-space/"+w.id+".webp"} width={420} height={747} alt="" sizes="(max-width:359px) 48px, (max-width:767px) 56px, 65px" loading="lazy"/><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span></button>)}
  </div></section>
 </div>
}
