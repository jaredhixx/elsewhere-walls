"use client";
import Image from "next/image";
import {useEffect,useRef,useState,type TouchEvent} from "react";
import {premiumEvent} from "@/lib/premium-analytics";
import styles from "@/app/storefront.module.css";
export type GalleryWallpaper={id:string;title:string;alt:string;previewPath:string;width:number|string;height:number};
export default function StorefrontGallery({sku,wallpapers}:{sku:string;wallpapers:readonly GalleryWallpaper[]}){
 const [index,setIndex]=useState(0),[phone,setPhone]=useState(false),[expanded,setExpanded]=useState(false);
 const root=useRef<HTMLElement>(null),touch=useRef<number|null>(null),main=useRef<HTMLDivElement>(null);
 const image=wallpapers[index];
 useEffect(()=>{const node=root.current;if(!node||!("IntersectionObserver" in window))return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){premiumEvent("premium_impression",{collection:sku});observer.disconnect()}},{threshold:.15});observer.observe(node);return()=>observer.disconnect()},[sku]);
 if(!image)return null;
 function go(next:number,method:"arrow"|"thumbnail"|"keyboard"|"swipe"|"all_images"){if(next<0||next>=wallpapers.length||next===index)return;setIndex(next);premiumEvent("premium_gallery",{collection:sku,method})}
 function finish(e:TouchEvent){if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>50)go(index+(dx<0?1:-1),"swipe")}
 return <section className={styles.gallery} aria-label="Wallpaper collection gallery" ref={root}>
 <div className={styles.galleryTools}><div><strong>Preview {index+1} of {wallpapers.length}</strong><span className={styles.miniLabel}>Watermarked preview</span></div><button type="button" aria-pressed={phone} className={styles.subtleButton} onClick={()=>setPhone(v=>!v)}>{phone?"Show art":"Phone preview"}</button></div>
 <div ref={main} className={styles.galleryMain} tabIndex={0} aria-label="Wallpaper preview. Use left and right arrows to browse." onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(index+(e.key==="ArrowRight"?1:-1),"keyboard")}}} onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={finish}>
 <div className={phone?styles.galleryPhone:styles.galleryArtwork}>
 <Image key={image.previewPath} src={image.previewPath} width={420} height={747} alt={image.alt} sizes="(max-width:767px) 90vw, 390px" priority={index===0} unoptimized/>
 {phone&&<div aria-hidden="true" className={styles.lockScreen}><span>9:41</span><small>Tuesday, September 17</small></div>}
 </div>
 </div>
 <div className={styles.galleryCaption} aria-live="polite"><h3>{image.title}</h3><div className={styles.arrows}><button type="button" aria-label="Previous wallpaper" disabled={index===0} onClick={()=>go(index-1,"arrow")}>←</button><button type="button" aria-label="Next wallpaper" disabled={index===wallpapers.length-1} onClick={()=>go(index+1,"arrow")}>→</button></div></div>
 <div className={styles.thumbRail} aria-label="Choose a wallpaper">{wallpapers.map((w,i)=><button type="button" key={w.previewPath} aria-pressed={i===index} aria-label={`Preview ${i+1}: ${w.title}`} className={styles.thumb} onClick={()=>go(i,"thumbnail")}><Image src={w.previewPath.replace("/paid-previews/","/paid-thumbs/")} width={100} height={178} alt="" sizes="72px" loading="lazy" unoptimized/><span>{i+1}</span></button>)}</div>
 <button type="button" className={styles.allImages} aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Hide full gallery":`See all ${wallpapers.length} wallpapers`} <span aria-hidden="true">{expanded?"−":"+"}</span></button>
 {expanded&&<div className={styles.fullGallery}>{wallpapers.map((w,i)=><figure key={w.previewPath}><button type="button" aria-label={`Select ${w.title} in large preview`} onClick={()=>{go(i,"all_images");main.current?.scrollIntoView({block:"center",behavior:"auto"});main.current?.focus({preventScroll:true})}}><Image src={w.previewPath} width={420} height={747} alt={w.alt} sizes="(max-width:767px) 90vw, 360px" loading="lazy" unoptimized/></button><figcaption>{w.title}</figcaption></figure>)}</div>}
 </section>
}

