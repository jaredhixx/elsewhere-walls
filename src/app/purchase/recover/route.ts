import {NextRequest,NextResponse} from "next/server";
import {checkoutConfig,squareTransport} from "@/lib/paid-checkout-server";
import {recoverVerifiedSession,cookieName,sealSession,SESSION_MS} from "@/lib/paid-checkout-core";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
 const config=checkoutConfig();
 const denied=()=>{const r=NextResponse.redirect(new URL("/purchase/resume?recovery=unavailable",config?.origin||"https://elsewherewalls.com"),303);r.headers.set("Cache-Control","private, no-store");r.headers.set("Referrer-Policy","no-referrer");return r};
 if(!config||req.headers.get("origin")!==config.origin)return new NextResponse("Recovery unavailable",{status:403,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 if(Number(req.headers.get("content-length")||0)>8000)return denied();
 try{
 if(!req.headers.get("content-type")?.includes("application/x-www-form-urlencoded"))return denied();
 const body=await req.text();if(Buffer.byteLength(body)>8000)return denied();
 const codes=new URLSearchParams(body).getAll("code");if(codes.length!==1)return denied();const code=codes[0];
 const session=await recoverVerifiedSession(typeof code==="string"?code.trim():null,config.cookieSecret,{locationId:config.locationId,mode:config.mode},squareTransport(config));
 if(!session)return denied();
 const response=NextResponse.redirect(new URL("/purchase/"+session.attempt,config.origin),303);
 response.cookies.set(cookieName(session.attempt),sealSession(session,config.cookieSecret),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:SESSION_MS/1000,priority:"high"});
 response.headers.set("Cache-Control","private, no-store");response.headers.set("Referrer-Policy","no-referrer");return response;
 }catch{return denied()}
}
