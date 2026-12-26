import {createHash,timingSafeEqual} from "node:crypto";
export const CUTOFF=Date.parse("2026-12-27T04:00:00Z");
export const ORIGIN="https://elsewherewalls.com";
const HASH="a70f50727a6eb143f1b5a8faee684ccd9c43ee6c9f2a33472ca2f7c3cca30218";
export type Asset={path:string;bytes:number;sha256:string;mime:"application/zip"|"image/jpeg"|"image/png"};
// Only NEW immutable files. Never include existing products or customer records.
export const ASSETS:Readonly<Record<string,Asset>>=Object.freeze({
  "dark-fantasy-space--enhanced-zip": {
    "path": "paid/dark-fantasy-space-enhanced-v1.zip",
    "bytes": 41888585,
    "sha256": "0863664e29d704685e83cb2cfb7145542f7a3dd14b638fd9e382a3b12dc12173",
    "mime": "application/zip"
  },
  "dark-fantasy-space--crimson-herald": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-crimson-herald.jpg",
    "bytes": 4820776,
    "sha256": "c49a1b8d497bd36375ebc028a41b3a6da395501f8e64989ced6f52b3d5383743",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--crimson-watcher": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-crimson-watcher.jpg",
    "bytes": 5455574,
    "sha256": "560ee26f46f662200b4c1f1a529d845e85cb5fb7c268f4e99e53c39797541c56",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--whirlpool-ferryman": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-whirlpool-ferryman.jpg",
    "bytes": 4904208,
    "sha256": "cb3f09f45e29bfdd70e3960091632c630b2d2fb9d15af795319a4dc85ea63705",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--alpine-starlight": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-alpine-starlight.jpg",
    "bytes": 4457108,
    "sha256": "02cfca47f6cd62cb024bc6cb359be60eab4e923f5a6819067e5f590af0ba2424",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--event-horizon": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-event-horizon.jpg",
    "bytes": 3849219,
    "sha256": "c78b094df8035d0f46cc609515129d543529f981b99a13ad6ecb1555d71719bb",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--diamond-ring-eclipse": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-diamond-ring-eclipse.jpg",
    "bytes": 3989298,
    "sha256": "b319d4bdec0b66add236122fe8d4c754d4e232d88a8b395d1e0ed3f835ad56bf",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--keeper-helix": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-keeper-helix.jpg",
    "bytes": 4962892,
    "sha256": "35f7d39658a7303622d1be48f6b12742f39f7619905ada7b25b41ae5f2843e90",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--horsehead-pilgrimage": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-horsehead-pilgrimage.jpg",
    "bytes": 4795510,
    "sha256": "799bad5f41399fbf8f541456d22c0a1b32c096565bdaa94bb54968b18dbc6719",
    "mime": "image/jpeg"
  },
  "dark-fantasy-space--pillars-bell": {
    "path": "paid/dark-fantasy-space/dark-fantasy-space-pillars-bell.jpg",
    "bytes": 4652322,
    "sha256": "70552744ca15bcc022c8df0f0d5b20823364d91f15d62427a6233388d64d6090",
    "mime": "image/jpeg"
  },
  "the-lanternwood--enhanced-zip": {
    "path": "paid/the-lanternwood-v1.zip",
    "bytes": 27336181,
    "sha256": "0ca034061d2ea53236bbfe511402e7724ce6759ad2f360e69a05dd5aa466526f",
    "mime": "application/zip"
  },
  "the-lanternwood--01-the-lanternwood": {
    "path": "paid/the-lanternwood/the-lanternwood-01-the-lanternwood.jpg",
    "bytes": 4633053,
    "sha256": "e375a2aaa8f23ae9bfcdc9b99165f321c7647a5d0d3696d61b815877bd885696",
    "mime": "image/jpeg"
  },
  "the-lanternwood--02-the-violet-sanctuary": {
    "path": "paid/the-lanternwood/the-lanternwood-02-the-violet-sanctuary.jpg",
    "bytes": 4525503,
    "sha256": "c60d5d9b058b13c4c03dabd9e4a5df9311c0e5b2eb59738815f3cde224014373",
    "mime": "image/jpeg"
  },
  "the-lanternwood--03-the-moonlit-stag": {
    "path": "paid/the-lanternwood/the-lanternwood-03-the-moonlit-stag.jpg",
    "bytes": 4151037,
    "sha256": "a3fbfbffa520896f8e46e369507f9912c1260b039a5715e6ac85d769048af6f4",
    "mime": "image/jpeg"
  },
  "the-lanternwood--04-emberfall-grove": {
    "path": "paid/the-lanternwood/the-lanternwood-04-emberfall-grove.jpg",
    "bytes": 4951131,
    "sha256": "7cf2895b427d3c2445927b2cb6647ba2333c7724865fe0df779ff7e73a764016",
    "mime": "image/jpeg"
  },
  "the-lanternwood--05-the-emerald-hollow": {
    "path": "paid/the-lanternwood/the-lanternwood-05-the-emerald-hollow.jpg",
    "bytes": 4864299,
    "sha256": "a92e956768863117e6c96ef19b43e55fbec1adc0745d20e4e1dac41d0fa2e31a",
    "mime": "image/jpeg"
  },
  "the-lanternwood--06-the-winter-witchwood": {
    "path": "paid/the-lanternwood/the-lanternwood-06-the-winter-witchwood.jpg",
    "bytes": 4209913,
    "sha256": "fdb1e6a5c45e7eca05644b1326e19e61f60c62379ddf9c9bc381987291a819ba",
    "mime": "image/jpeg"
  }
});
export const headers={"Cache-Control":"private, no-store, max-age=0","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow, noarchive"};
export function authorized(authorization:string|null,expectedHash=HASH){
 // The token must encode 256 random bits, not a short password or an API key.
 const token=/^Bearer ([a-f0-9]{64}|[A-Za-z0-9_-]{43})$/.exec(authorization??"")?.[1];
 if(!token||!/^[a-f0-9]{64}$/.test(expectedHash))return false;
 return timingSafeEqual(createHash("sha256").update(token,"utf8").digest(),Buffer.from(expectedHash,"hex"));
}
export function allowedDeployment(env:Record<string,string|undefined>,url:string,host:string|null,forwardedHost:string|null,origin:string|null,now:number){
 if(!Number.isFinite(now)||now>=CUTOFF||env.VERCEL!=="1"||env.VERCEL_ENV!=="production"||env.ELSEWHERE_SITE_ORIGIN!==ORIGIN)return false;
 // Disable any emulator or custom Blob endpoint overrides. Never send a delegated
 // capability to a non-Vercel origin, including an attacker-controlled proxy.
 if(env.VERCEL_BLOB_API_URL||env.NEXT_PUBLIC_VERCEL_BLOB_API_URL)return false;
 try{return new URL(url).origin===ORIGIN&&host==="elsewherewalls.com"&&(!forwardedHost||forwardedHost===host)&&(!origin||origin===ORIGIN)}catch{return false}
}
export type UploadRequest={operation:"sign"|"verify";id:string;bytes:number;sha256:string};
export function parseUpload(raw:unknown,assets=ASSETS):{request:UploadRequest;asset:Asset}|null{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const r=raw as Record<string,unknown>;
 if(Object.keys(r).length!==4||!["operation","id","bytes","sha256"].every(k=>Object.hasOwn(r,k))||(r.operation!=="sign"&&r.operation!=="verify")||typeof r.id!=="string"||!Object.hasOwn(assets,r.id))return null;
 const asset=assets[r.id];
 if(!Number.isSafeInteger(asset.bytes)||asset.bytes<=0||!/^paid\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.(zip|jpg|jpeg|png)$/.test(asset.path)||!/^[a-f0-9]{64}$/.test(asset.sha256)||r.bytes!==asset.bytes||r.sha256!==asset.sha256)return null;
 return {request:r as UploadRequest,asset};
}
export function signOptions(asset:Asset,now:number){
 const validUntil=Math.min(now+5*60_000,CUTOFF);
 return {delegate:{pathname:asset.path,operations:["put"] as const,validUntil,allowedContentTypes:[asset.mime],maximumSizeInBytes:asset.bytes},url:{operation:"put" as const,pathname:asset.path,access:"private" as const,validUntil,allowedContentTypes:[asset.mime],maximumSizeInBytes:asset.bytes,allowOverwrite:false,addRandomSuffix:false}};
}
export function trustedUploadUrl(raw:string,asset:Asset){
 try{const u=new URL(raw);return u.origin==="https://vercel.com"&&u.pathname==="/api/blob/"&&!u.username&&!u.password&&!u.hash&&u.searchParams.getAll("pathname").length===1&&u.searchParams.get("pathname")===asset.path}catch{return false}
}
export type PrivateObject={pathname:string;size:number;contentType:string;url:string;stream:ReadableStream<Uint8Array>};
export function privateMetadataMatches(blob:PrivateObject,asset:Asset){
 if(blob.pathname!==asset.path||blob.size!==asset.bytes||blob.contentType!==asset.mime)return false;
 try{const u=new URL(blob.url);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&/^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/i.test(u.hostname)&&decodeURIComponent(u.pathname)==="/"+asset.path}catch{return false}
}
export async function verifyObject(blob:PrivateObject,asset:Asset):Promise<boolean>{
 if(!privateMetadataMatches(blob,asset)){await blob.stream.cancel().catch(()=>{});return false}
 const reader=blob.stream.getReader();const digest=createHash("sha256");let bytes=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>asset.bytes){await reader.cancel().catch(()=>{});return false}digest.update(value)}
 return bytes===asset.bytes&&timingSafeEqual(digest.digest(),Buffer.from(asset.sha256,"hex"))}catch{return false}finally{reader.releaseLock()}
}
export type UploadOps={exists:(path:string)=>Promise<boolean>;mint:(asset:Asset,now:number)=>Promise<string>;getPrivate:(path:string)=>Promise<PrivateObject|null>};
export async function handleAuthorizedUpload(parsed:{request:UploadRequest;asset:Asset},ops:UploadOps,now:()=>number=Date.now){
 const {request,asset}=parsed;const start=now();
 if(!Number.isFinite(start)||start>=CUTOFF)return {status:404,body:{ok:false}};
 try{
  if(request.operation==="sign"){
   // Check existence before issuing a link. Concurrent races are independently
   // enforced by Vercel's signed allowOverwrite=false on the immutable pathname.
   if(await ops.exists(asset.path))return {status:409,body:{ok:false}};
   if(now()>=CUTOFF)return {status:404,body:{ok:false}};
   const uploadUrl=await ops.mint(asset,now());
   if(now()>=CUTOFF||!trustedUploadUrl(uploadUrl,asset))return {status:404,body:{ok:false}};
   return {status:200,body:{ok:true,uploadUrl}};
  }
  const blob=await ops.getPrivate(asset.path);
  const ok=!!blob&&await verifyObject(blob,asset)&&now()<CUTOFF;
  return {status:ok?200:409,body:{ok}};
 }catch{return {status:503,body:{ok:false}}}
}
export async function readBoundedJson(req:Request):Promise<unknown>{
 const declared=req.headers.get("content-length");
 if(!req.body||declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>1024))return null;
 const reader=req.body.getReader();let length=0;const parts:Uint8Array[]=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>1024){await reader.cancel().catch(()=>{});return null}parts.push(value)}
 return JSON.parse(Buffer.concat(parts,length).toString("utf8"))}catch{return null}finally{reader.releaseLock()}
}
