import { NextRequest,NextResponse } from "next/server";
import {checkoutConfig,ensurePrivatePack,squareTransport} from "@/lib/paid-checkout-server";
import {checkoutRequest,cookieName,newAttempt,sealSession,sessionFor,SESSION_MS,trustedSquareCheckoutUrl} from "@/lib/paid-checkout-core";
export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(req:NextRequest){
 const config=checkoutConfig();
 if(!config)return new NextResponse("Checkout is not available yet.",{status:503,headers:{"Cache-Control":"no-store"}});
 if(req.headers.get("origin")!==config.origin)return new NextResponse("Invalid checkout origin",{status:403});
 let phase="private-pack";
 try{
  // No merchant payment link is created until private product storage is verified.
  await ensurePrivatePack(config);
  phase="square-create";
  const attempt=newAttempt();
  const result=await squareTransport(config)("/v2/online-checkout/payment-links",{method:"POST",body:JSON.stringify(checkoutRequest(attempt,config.locationId,config.origin,config.supportEmail))}) as {payment_link?:{order_id?:string;url?:string}};
  phase="square-response";
  const orderId=result.payment_link?.order_id,url=result.payment_link?.url;
  if(!orderId||!url)throw Error("Missing checkout link");
  phase="session";
  const session=sessionFor(attempt,orderId,config.locationId,config.mode);
  phase="trusted-host";
  const response=NextResponse.redirect(trustedSquareCheckoutUrl(url,config.mode),303);
  phase="cookie";
  response.cookies.set(cookieName(attempt),sealSession(session,config.cookieSecret),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:SESSION_MS/1000,priority:"high"});
  response.headers.set("Cache-Control","no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
 }catch{console.warn("[checkout] start failed",{phase,mode:config.mode});return NextResponse.redirect(new URL("/?checkout=unavailable#dark-fantasy-space",config.origin),303)}
}
