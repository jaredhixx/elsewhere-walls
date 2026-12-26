import { NextRequest,NextResponse } from "next/server";
import { validateCommission } from "@/lib/commission-core";
import { commissionConfig,submitCommission } from "@/lib/commission-server";
export const runtime="nodejs";
function reply(status:number,body:object){return NextResponse.json(body,{status,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}})}
export async function POST(req:NextRequest){
 const config=commissionConfig();
 if(!config)return reply(503,{error:"Commission requests are not open yet."});
 if(req.headers.get("origin")!==config.origin||!req.headers.get("content-type")?.startsWith("application/json"))return reply(403,{error:"Invalid request."});
 // Vercel overwrites this forwarded-IP header; do not trust user-supplied X-Forwarded-For.
 const ip=req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim();
 if(!ip||!process.env.VERCEL)return reply(503,{error:"Secure request protection unavailable."});
 try{
 const body=await req.text();if(Buffer.byteLength(body)>12000)return reply(413,{error:"Request too long."});
 const data=validateCommission(JSON.parse(body));if(!data)return reply(400,{error:"Please check your information and consent."});
 const result=await submitCommission(data,ip,config.secret);
 if(result.status==="limited")return reply(429,{error:"Please wait 15 minutes before trying again."});
 if(result.status!=="accepted")return reply(503,{error:"Request not saved. Please try again later."});
 return reply(201,{receipt:result.receipt});
 }catch{return reply(400,{error:"Invalid request."})}
}
