import Link from "next/link";
import {cookies} from "next/headers";
import {checkoutConfig,squareTransport} from "@/lib/paid-checkout-server";
import {cookieName,readSession,validAttempt,verifySquarePayment,sealRecovery} from "@/lib/paid-checkout-core";
import {findProduct} from "@/lib/product-contract";
import {paidPacks} from "@/lib/store-catalog";
import RecoveryCode from "@/components/purchase-recovery-code";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const metadata={title:"Your download | Elsewhere Walls",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default async function Purchase({params}:{params:Promise<{attempt:string}>}){
 const {attempt}=await params,config=checkoutConfig(),jar=await cookies();
 const session=config&&validAttempt(attempt)?readSession(jar.get(cookieName(attempt))?.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode}):null;
 const product=session?findProduct(session.sku):null;
 const status=session&&config?(await verifySquarePayment(session,squareTransport(config))).status:"no-session";
 const packs=status==="paid"&&product?paidPacks.filter(pack=>(product.entitlements as readonly string[]).includes(pack.id)):[];
 const code=status==="paid"&&session&&config?sealRecovery(session,config.cookieSecret):null;
 let title="Find your purchase",copy="Open the browser where you paid, or restore your purchase with a saved recovery code. If you have neither, contact support with your Square receipt number and purchase email. Never send card details.";
 if(status==="paid"){title="Your wallpapers are ready.";copy="Payment verified. Download the complete collection ZIP or open and save individual images. Keep your recovery code if you change browsers or devices."}
 if(status==="pending"){title="Waiting for payment confirmation.";copy="If you just paid, wait a moment and refresh this page. Do not buy a second time."}
 if(status==="refunded"){title="This purchase is refunded.";copy="Downloads are no longer available for this order. Contact support if this seems incorrect."}
 if(status==="unavailable"){title="We could not verify the payment yet.";copy="Please refresh shortly. You do not need to pay again."}
 if(status==="invalid"){title="This order is not eligible for download.";copy="No download has been issued. If you paid, contact support with your Square receipt number."}
 return <main className="site-shell paid-return"><header className="site-header"><Link href="/" className="site-wordmark">Elsewhere</Link></header><section className="purchase-panel"><p className="eyebrow">{product?.title??"Wallpapers"}</p><h1>{title}</h1><p>{copy}</p>
 {packs.map(pack=><section key={pack.id} className="purchase-pack" style={{display:"grid",gap:12,borderTop:"1px solid var(--border)",paddingTop:16}}>
 <h2>{pack.title}</h2><a className="primary-link" href={"/purchase/"+attempt+"/download?sku="+encodeURIComponent(pack.id)}>{pack.id==="dark-fantasy-space"?"Download original PNG ZIP":"Download enhanced JPG ZIP"}</a>{pack.id==="dark-fantasy-space"&&<a className="primary-link" href={"/purchase/"+attempt+"/download?sku="+encodeURIComponent(pack.id)+"&variant=enhanced"}>Download enhanced JPG ZIP</a>}
 <details className="saving-help"><summary>Open and save individual wallpapers ({pack.wallpapers.length})</summary><div className="saving-help-content" style={{display:"grid",gap:8}}>{pack.wallpapers.map(w=><a key={w.id} href={"/purchase/"+attempt+"/download?sku="+encodeURIComponent(pack.id)+"&image="+encodeURIComponent(w.id)} className="resume-link" style={{minHeight:44}}>{w.title} - {w.format}</a>)}</div></details></section>)}
 {code&&<RecoveryCode code={code}/>}
 {status==="paid"&&<p>On iPhone, open a wallpaper image and use Share / Save Image. If a TikTok in-app download is limited, save your recovery code first, open elsewherewalls.com in Safari, then choose Resume download. No second payment is needed.</p>}
 {(status==="pending"||status==="unavailable")&&<a className="primary-link" href={"/purchase/"+attempt}>Check payment again</a>}
 <Link href="/purchase/resume">Resume a previous download</Link><a href={"mailto:"+(config?.supportEmail||"contact.hixx@gmail.com")}>Contact download support</a><Link href="/">Back to wallpapers</Link></section></main>
}
