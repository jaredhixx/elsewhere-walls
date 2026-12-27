import Link from "next/link";
import {cookies} from "next/headers";
import {checkoutConfig} from "@/lib/paid-checkout-server";
import {cookieName,readSession,validAttempt,type Session} from "@/lib/paid-checkout-core";
import {findProduct} from "@/lib/product-contract";
export const dynamic="force-dynamic";
export const metadata={title:"Resume your download | Elsewhere Walls",robots:{index:false,follow:false},referrer:"same-origin" as const};
export default async function Resume({searchParams}:{searchParams:Promise<{recovery?:string}>}){
 const config=checkoutConfig(),jar=await cookies(),params=await searchParams;
 const sessions:Session[]=[];
 if(config)for(const item of jar.getAll()){const attempt=item.name.replace("__Host-ew-purchase-","");if(!validAttempt(attempt)||item.name!==cookieName(attempt))continue;const session=readSession(item.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode});if(session)sessions.push(session)}
 sessions.sort((a,b)=>b.createdAt-a.createdAt);
 return <main className="site-shell paid-return"><header className="site-header"><Link href="/" className="site-wordmark">Elsewhere</Link></header><section className="purchase-panel"><p className="eyebrow">Download recovery</p><h1>Resume your download</h1>
 {sessions.length?<><p>Choose a checkout from this browser. We will verify the payment again before unlocking your files.</p>{sessions.map(s=><Link className="primary-link" key={s.attempt} href={"/purchase/"+s.attempt}>{findProduct(s.sku)?.title} / {new Date(s.createdAt).toLocaleString("en-US",{timeZone:"UTC",dateStyle:"medium",timeStyle:"short"})} UTC</Link>)}</>:<p>No recent checkout was found on this browser. If you saved a recovery code, paste it below.</p>}
 {config&&<form method="post" action="/purchase/recover" className="commission-form" style={{marginTop:8}}><h2>Restore with recovery code</h2><p>Use the private recovery code from your verified purchase, not the Square order number.</p><label>Recovery code<textarea name="code" required rows={3} maxLength={2500} spellCheck={false} autoComplete="off" autoCapitalize="none"/></label>{params.recovery==="unavailable"&&<p role="alert">We could not restore this purchase. Check the code or contact support; do not pay again.</p>}<button type="submit" className="studio-button">Restore purchase</button></form>}
 <p>Lost the code or your original browser? Contact support using your Square receipt number and purchase email. Never send card details.</p><a href={"mailto:"+(config?.supportEmail||"contact.hixx@gmail.com")}>Contact download support</a><Link href="/">Back to wallpapers</Link></section></main>
}
