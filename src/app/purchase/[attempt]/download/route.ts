import {NextRequest,NextResponse} from "next/server";
import {checkoutConfig,mintPrivateAsset,squareTransport} from "@/lib/paid-checkout-server";
import {cookieName,readSession,validAttempt} from "@/lib/paid-checkout-core";
import {authorizeAsset} from "@/lib/private-asset-core";
import {privateManifest} from "@/lib/private-asset-manifest";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest,{params}:{params:Promise<{attempt:string}>}){
 const {attempt}=await params,config=checkoutConfig();
 if(!config||!validAttempt(attempt))return new NextResponse("Download unavailable",{status:403,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 const session=readSession(req.cookies.get(cookieName(attempt))?.value,config.cookieSecret,{attempt,locationId:config.locationId,mode:config.mode});
 const query=req.nextUrl.searchParams;if(query.getAll("sku").length>1||query.getAll("image").length>1||query.getAll("variant").length>1)return new NextResponse("Invalid download",{status:400,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 const result=await authorizeAsset(session,query.get("sku"),query.get("image"),privateManifest,squareTransport(config),mintPrivateAsset,Date.now(),query.get("variant"));
 if(result.status!=="paid"||!result.url){const denied=NextResponse.redirect(new URL("/purchase/"+attempt,config.origin),303);denied.headers.set("Cache-Control","private, no-store");denied.headers.set("Referrer-Policy","no-referrer");return denied}
 const response=NextResponse.redirect(result.url,303);response.headers.set("Cache-Control","private, no-store");response.headers.set("Referrer-Policy","no-referrer");return response;
}
