import Link from "next/link";
import {cookies} from "next/headers";
import {checkoutConfig} from "@/lib/paid-checkout-server";
import {cookieName,readSession,validAttempt,type Session} from "@/lib/paid-checkout-core";
export const dynamic="force-dynamic";
export const metadata={title:"Resume your download | Elsewhere Walls",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default async function Resume(){
 const config=checkoutConfig(),jar=await cookies();
 const sessions:Session[]=[];
 if(config)for(const item of jar.getAll()){const attempt=item.name.replace("__Host-ew-purchase-","");if(!validAttempt(attempt)||item.name!==cookieName(attempt))continue;const session=readSession(item.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode});if(session)sessions.push(session)}
 sessions.sort((a,b)=>b.createdAt-a.createdAt);
 return <main className="site-shell paid-return"><header className="site-header"><Link href="/" className="site-wordmark">Elsewhere</Link></header><section className="purchase-panel"><p className="eyebrow">Download recovery</p><h1>Resume your download</h1>{sessions.length?<><p>Choose a checkout from this browser. We&apos;ll verify the payment again before unlocking your pack.</p>{sessions.map(s=><Link className="primary-link" key={s.attempt} href={"/purchase/"+s.attempt}>Dark Fantasy Space · {new Date(s.createdAt).toLocaleString("en-US",{timeZone:"UTC",dateStyle:"medium",timeStyle:"short"})} UTC</Link>)}</>:<p>No recent checkout was found on this browser. Reopen the browser used to pay, or contact support with your Square receipt number and purchase email. Never send card details.</p>}<a href={"mailto:"+(config?.supportEmail||"contact.hixx@gmail.com")}>Contact download support</a><Link href="/">Back to wallpapers</Link></section></main>
}
