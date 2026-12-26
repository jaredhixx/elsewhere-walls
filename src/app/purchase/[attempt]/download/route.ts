import {NextRequest,NextResponse} from "next/server";
import {checkoutConfig,mintPrivateDownload,squareTransport} from "@/lib/paid-checkout-server";
import {authorizeDownload,cookieName,readSession,validAttempt} from "@/lib/paid-checkout-core";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest,{params}:{params:Promise<{attempt:string}>}){
 const {attempt}=await params;
 const config=checkoutConfig();
 if(!config||!validAttempt(attempt))return new NextResponse("Download unavailable",{status:403,headers:{"Cache-Control":"no-store"}});
 const session=readSession(req.cookies.get(cookieName(attempt))?.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode});
 const result=await authorizeDownload(session,squareTransport(config),()=>mintPrivateDownload(config));
 if(result.status!=="paid"||!result.url){const denied=NextResponse.redirect(new URL("/purchase/"+attempt,config.origin),303);denied.headers.set("Cache-Control","no-store");return denied}
 const response=NextResponse.redirect(result.url,303);
 response.headers.set("Cache-Control","private, no-store");
 response.headers.set("Referrer-Policy","no-referrer");
 return response;
}
