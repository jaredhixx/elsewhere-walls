import Link from "next/link";
import {cookies} from "next/headers";
import {checkoutConfig,squareTransport} from "@/lib/paid-checkout-server";
import {cookieName,readSession,validAttempt,verifySquarePayment} from "@/lib/paid-checkout-core";
import {paidCollection} from "@/lib/paid-collection";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const metadata={title:"Your download | Elsewhere Walls",robots:{index:false,follow:false},referrer:"no-referrer" as const};

export default async function Purchase({params}:{params:Promise<{attempt:string}>}){
 const {attempt}=await params;
 const config=checkoutConfig();
 const jar=await cookies();
 const session=config&&validAttempt(attempt)?readSession(jar.get(cookieName(attempt))?.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode}):null;
 const status=session&&config?(await verifySquarePayment(session,squareTransport(config))).status:"no-session";
 let title="Find your purchase",copy="If you purchased on this device, reopen the download page in the same browser. Otherwise, contact support with your Square receipt number and purchase email. Never send card details.";
 if(status==="paid"){title="Your wallpapers are ready.";copy="Payment verified. Download the original nine PNGs. You can return to this page on the same browser for seven days."}
 if(status==="pending"){title="Waiting for payment confirmation.";copy="If you just paid, wait a moment and refresh this page. Do not buy a second time."}
 if(status==="refunded"){title="This purchase is refunded.";copy="Downloads are no longer available for this order. Contact support if this seems incorrect."}
 if(status==="unavailable"){title="We couldn't verify the payment yet.";copy="Please refresh shortly. You do not need to pay again."}
 if(status==="invalid"){title="This order isn't eligible for download.";copy="No download has been issued. If you paid, contact support with your Square receipt number."}
 return <main className="site-shell paid-return"><header className="site-header"><Link href="/" className="site-wordmark">Elsewhere</Link></header><section className="purchase-panel"><p className="eyebrow">{paidCollection.title}</p><h1>{title}</h1><p>{copy}</p>{status==="paid"&&<a className="primary-link" href={"/purchase/"+attempt+"/download"}>Download your pack · 34.3 MB</a>}{(status==="pending"||status==="unavailable")&&<a className="primary-link" href={"/purchase/"+attempt}>Check payment again</a>}<Link href="/purchase/resume">Resume a previous download</Link><a href={"mailto:"+(config?.supportEmail||"contact.hixx@gmail.com")}>Contact download support</a><Link href="/">Back to wallpapers</Link></section></main>
}
