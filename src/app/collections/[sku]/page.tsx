import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {paidPacks,paidBundle,catalogReady} from "@/lib/store-catalog";
import {findProduct} from "@/lib/product-contract";
import {checkoutConfig} from "@/lib/paid-checkout-server";
import PaidCheckout from "@/components/paid-checkout";
import CampaignCapture from "@/components/campaign-capture";
import StorefrontGallery from "@/components/storefront-gallery";
import styles from "../../storefront.module.css";
type Params={params:Promise<{sku:string}>};
const usd=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
function product(id:string){return id===paidBundle.id?(catalogReady?paidBundle:null):paidPacks.find(p=>p.id===id)}
export async function generateMetadata({params}:Params):Promise<Metadata>{const {sku}=await params,p=product(sku);return p?{title:p.title+" | Elsewhere Walls",description:p.description}:{title:"Collection not found | Elsewhere Walls"}}
export default async function CollectionPage({params}:Params){
 const {sku}=await params,p=product(sku);if(!p)notFound();
 const bundle=sku===paidBundle.id,bundleIds:readonly string[]=findProduct(paidBundle.id)?.entitlements??[],bundlePacks=paidPacks.filter(pack=>bundleIds.includes(pack.id));const wallpapers=bundle?bundlePacks.flatMap(pack=>pack.wallpapers):(p as (typeof paidPacks)[number]).wallpapers;
 const checkout=checkoutConfig();const separate=bundlePacks.reduce((n,pack)=>n+pack.priceCents,0);
 return <main className={styles.store}><CampaignCapture/><div className={styles.shell}>
 <header className={styles.header+" "+styles.productHeader}><Link className={styles.wordmark} href="/">Elsewhere<span>WALLS</span></Link><nav aria-label="Store navigation"><Link href="/#collections">Collections</Link><Link href="/#moonlit-meadows" className={styles.desktopFree}>Free</Link><Link href="/purchase/resume">My download</Link></nav></header>
 <Link className={styles.back} href="/#collections">← All collections</Link>
 <section className={styles.detailTitle}><p className={styles.eyebrow}>{bundle?`${bundlePacks.length} curated collections`:"Original digital wallpaper collection"}</p><h1>{p.title}</h1><p>{p.description}</p></section>
 <div className={styles.productLayout}>
  <section id="purchase" className={styles.purchaseAction} aria-label="Collection price and checkout"><div className={styles.priceRow}><span>{wallpapers.length} original wallpapers</span><strong>{p.priceLabel}<small> USD</small></strong></div>{bundle&&<p className={styles.bundleSavings}>{usd(separate)} separately · Save {usd(separate-p.priceCents)}</p>}<PaidCheckout enabled={!!checkout} sandbox={checkout?.mode==="sandbox"} sku={p.id} priceLabel={p.priceLabel} compact/></section>
  <StorefrontGallery sku={sku} wallpapers={wallpapers}/>
  <aside className={styles.purchasePanel} aria-label="What you receive">
   <h2>{bundle?"Many worlds. One collection.":"Make it yours."}</h2><p>{bundle?`All ${bundlePacks.length} included premium collections, together in a single purchase.`:"Original vertical phone wallpapers, delivered without the preview watermark."}</p>
   <ul className={styles.specList}><li>{wallpapers.length} enhanced JPGs, 2160 × 3840 px (upscaled, not native 4K)</li>{(sku==="dark-fantasy-space"||bundle&&bundleIds.includes("dark-fantasy-space"))&&<li>Dark Fantasy Space also includes the 9 original PNGs, 940–941 × 1672 px</li>}<li>One-time purchase · No subscription</li><li>Personal wallpaper use</li><li>ZIP or individual wallpaper download after verification</li></ul>
   {bundle&&<div className={styles.bundleIncluded}>{bundlePacks.map(pack=><Link key={pack.id} href={`/collections/${pack.id}`}><Image src={pack.wallpapers[0].previewPath.replace("/paid-previews/","/paid-thumbs/")} width={100} height={178} alt="" sizes="56px" loading="lazy" unoptimized/><span>{pack.title}<small>{pack.wallpapers.length} wallpapers</small></span><span aria-hidden="true">↗</span></Link>)}</div>}
   <p className={styles.note}>No Elsewhere account required. <Link href="/#install-guide">How to set your wallpaper</Link>.</p><Link href="/purchase/resume" className={styles.recoveryLink}>Already purchased? Resume download ↗</Link>
  </aside>
 </div>
 <section className={styles.related}><p className={styles.eyebrow}>More Elsewhere</p><h2>Find another world.</h2><div className={styles.relatedGrid}>{paidPacks.filter(pack=>pack.id!==sku).map(pack=><Link key={pack.id} href={`/collections/${pack.id}`}><Image src={pack.wallpapers[0].previewPath.replace("/paid-previews/","/paid-card-previews/")} width={220} height={391} alt={pack.wallpapers[0].alt} sizes="(max-width:600px) 110px, 240px" loading="lazy" unoptimized/><span>{pack.title}<small>{pack.priceLabel}</small></span></Link>)}</div></section>
 <footer className={styles.footer}><Link href="/">Elsewhere Walls</Link><Link href="/#commissions">Custom artwork</Link><Link href="/purchase/resume">Resume download</Link></footer>
 </div></main>
}







