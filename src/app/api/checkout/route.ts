import {NextRequest,NextResponse} from "next/server";
import {checkoutConfig,ensureProductAssets,squareTransport} from "@/lib/paid-checkout-server";
import {cookieName,SESSION_MS} from "@/lib/paid-checkout-core";
import {submittedProduct,startCheckout} from "@/lib/checkout-start-core";
import type {ProductId} from "@/lib/product-contract";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
 const config=checkoutConfig();
 if(!config)return new NextResponse("Checkout is not available yet.",{status:503,headers:{"Cache-Control":"no-store"}});
 if(req.headers.get("origin")!==config.origin)return new NextResponse("Invalid checkout origin",{status:403,headers:{"Cache-Control":"no-store"}});
 let phase="parse",sku:ProductId="dark-fantasy-space";
 try{
  const contentType=req.headers.get("content-type")||"";
  if(Number(req.headers.get("content-length")||0)>4096)return new NextResponse("Invalid checkout",{status:413,headers:{"Cache-Control":"no-store"}});
  const body=await req.text();if(Buffer.byteLength(body)>4096)return new NextResponse("Invalid checkout",{status:413,headers:{"Cache-Control":"no-store"}});
  const values=contentType.includes("application/x-www-form-urlencoded")?new URLSearchParams(body).getAll("sku"):[];
  if((!contentType&&body.trim())||(contentType&&!contentType.includes("application/x-www-form-urlencoded")))return new NextResponse("Invalid checkout",{status:400,headers:{"Cache-Control":"no-store"}});
  const selected=submittedProduct(values);if(!selected)return new NextResponse("Unknown collection",{status:400,headers:{"Cache-Control":"no-store"}});sku=selected;
  const result=await startCheckout(sku,config,ensureProductAssets,squareTransport(config),p=>{phase=p});
  phase="cookie";const response=NextResponse.redirect(result.redirect,303);
  response.cookies.set(cookieName(result.attempt),result.cookie,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:SESSION_MS/1000,priority:"high"});
  response.headers.set("Cache-Control","no-store");response.headers.set("Referrer-Policy","no-referrer");return response;
 }catch{console.warn("[checkout] start failed",{phase,mode:config.mode});const denied=NextResponse.redirect(new URL("/collections/"+sku+"?checkout=unavailable",config.origin),303);denied.headers.set("Cache-Control","no-store");denied.headers.set("Referrer-Policy","no-referrer");return denied}
}
