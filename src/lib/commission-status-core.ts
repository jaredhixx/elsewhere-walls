import {createHash,timingSafeEqual} from "node:crypto";

const REQUEST_PREFIX="commissions/requests/";
// The first live commission-capable Production deployment began at this UTC instant.
// All earlier shared-prefix entries were preview-only; never alert for those.
const PRODUCTION_COMMISSION_START=Date.parse("2026-12-26T20:35:42.000Z");
const MAX_PAGES=20;
const PAGE_SIZE=1000;
const receiptPattern=/^commissions\/requests\/([0-9a-f]{24})\.json$/;

type CommissionMetadata={pathname:string;uploadedAt:Date};
type CommissionPage={blobs:CommissionMetadata[];hasMore:boolean;cursor?:string};
export type ListCommissionMetadata=(options:{prefix:string;limit:number;cursor?:string})=>Promise<CommissionPage>;

export function authorizedCommissionMonitor(authorization:string|null,expectedHash:string):boolean{
 // Tokens are generated from 256 bits of entropy and represented as hex or base64url.
 // Reject malformed inputs without hashing arbitrary-length user data.
 if(!authorization||!/^Bearer [A-Za-z0-9_-]{43,128}$/i.test(authorization)||!/^[0-9a-f]{64}$/i.test(expectedHash))return false;
 const presented=createHash("sha256").update(authorization.slice(7),"utf8").digest();
 return timingSafeEqual(presented,Buffer.from(expectedHash,"hex"));
}
export const isProductionCommissionMonitor=(vercel:string|undefined,environment:string|undefined)=>vercel==="1"&&environment==="production";

export async function commissionAggregate(listMetadata:ListCommissionMetadata){
 const receipts=new Set<string>(),cursors=new Set<string>();
 let cursor:string|undefined,newest=-Infinity;
 for(let i=0;i<MAX_PAGES;i++){
  const page=await listMetadata({prefix:REQUEST_PREFIX,limit:PAGE_SIZE,...(cursor?{cursor}:{})});
  if(!Array.isArray(page.blobs)||page.blobs.length>PAGE_SIZE||typeof page.hasMore!=="boolean")throw Error("Incomplete request metadata");
  for(const blob of page.blobs){
   const receipt=receiptPattern.exec(blob.pathname)?.[1];
   if(!receipt)continue;
   const uploaded=blob.uploadedAt instanceof Date?blob.uploadedAt.getTime():NaN;
   if(!Number.isFinite(uploaded))throw Error("Invalid request timestamp");
   if(uploaded<PRODUCTION_COMMISSION_START)continue;
   receipts.add(receipt);newest=Math.max(newest,uploaded);
  }
  if(!page.hasMore)return {total:receipts.size,newestUploadedAt:receipts.size?new Date(newest).toISOString():null};
  if(!page.cursor||cursors.has(page.cursor))throw Error("Incomplete request metadata");
  cursor=page.cursor;cursors.add(cursor);
 }
 // Never report a partial total as a successful complete scan.
 throw Error("Request metadata scan limit reached");
}

export const commissionStatusHeaders={"Cache-Control":"private, no-store, max-age=0","CDN-Cache-Control":"no-store","Vercel-CDN-Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Vary":"Authorization"};
function reply(status:number,body:object){return Response.json(body,{status,headers:commissionStatusHeaders})}
export async function commissionStatusResponse(request:Request,production:boolean,expectedHash:string,listMetadata:ListCommissionMetadata){
 if(!production)return reply(404,{error:"Not found"});
 if(!authorizedCommissionMonitor(request.headers.get("authorization"),expectedHash))return reply(401,{error:"Unauthorized"});
 try{return reply(200,await commissionAggregate(listMetadata))}
 catch{return reply(503,{error:"Status unavailable"})}
}