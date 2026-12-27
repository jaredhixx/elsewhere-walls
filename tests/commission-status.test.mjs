import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {authorizedCommissionMonitor,isProductionCommissionMonitor,commissionAggregate,commissionStatusResponse} from "../src/lib/commission-status-core.ts";
import {storeCommission,validateCommission} from "../src/lib/commission-core.ts";

const token="TEST"+ "A".repeat(60),hash=createHash("sha256").update(token).digest("hex");
const request=(auth,origin)=>new Request("https://example.test/api/studio/commission-status",{headers:{...(auth?{authorization:auth}:{}),...(origin?{origin}:{})}});
const rec=(id,time)=>({pathname:"commissions/requests/"+id+".json",uploadedAt:new Date(time),email:"never-return@example.test",url:"https://private.example.test",budget:"private detail"});
const a=rec("a".repeat(24),"2026-12-26T20:35:42Z"),b=rec("b".repeat(24),"2026-12-26T20:35:53Z");
const sandbox=rec("c".repeat(24),"2026-12-26T20:35:41.999Z");
const expectPrivateHeaders=(r)=>{
 assert.match(r.headers.get("cache-control"),/no-store/);
 assert.equal(r.headers.get("cdn-cache-control"),"no-store");
 assert.equal(r.headers.get("vercel-cdn-cache-control"),"no-store");
 assert.equal(r.headers.get("access-control-allow-origin"),null);
 assert.equal(r.headers.get("referrer-policy"),"no-referrer");
};

test("high-entropy bearer hash only; wrong, malformed, missing and unconfigured denied",()=>{
 assert(authorizedCommissionMonitor("Bearer "+token,hash));
 assert(authorizedCommissionMonitor("bearer "+token,hash.toUpperCase()));
 for(const bad of [null,"Bearer "+token+"x","Basic "+token,"Bearer short","Bearer "+token+" "+token,"Bearer "+"x".repeat(129)])
  assert.equal(authorizedCommissionMonitor(bad,hash),false);
 assert.equal(authorizedCommissionMonitor("Bearer "+token,""),false);
});
test("non-production rejects even valid bearer without invoking storage",async()=>{
 assert(isProductionCommissionMonitor("1","production"));
 for(const pair of [[undefined,"production"],["0","production"],["1","preview"],["1","development"],["1",undefined]]){
  assert.equal(isProductionCommissionMonitor(...pair),false);
  let calls=0;const response=await commissionStatusResponse(request("Bearer "+token),isProductionCommissionMonitor(...pair),hash,async()=>{calls++;throw Error("must not call")});
  assert.equal(response.status,404);assert.equal(calls,0);expectPrivateHeaders(response);
 }
});
test("unauthorized production never lists or leaks metadata, regardless of origin",async()=>{
 for(const auth of [undefined,"Bearer "+"X".repeat(64),"Bearer too-short"]){
  let calls=0;const response=await commissionStatusResponse(request(auth,"https://evil.example.test"),true,hash,async()=>{calls++;return {blobs:[a],hasMore:false}});
  assert.equal(response.status,401);assert.equal(calls,0);assert.deepEqual(await response.json(),{error:"Unauthorized"});expectPrivateHeaders(response);
 }
});
test("aggregate counts only exact production path; filters prelaunch sandbox, dedupes and returns newest valid metadata",async()=>{
 const calls=[];
 const response=await commissionStatusResponse(request("Bearer "+token),true,hash,async options=>{
  calls.push(options);return options.cursor?{blobs:[a,b,{...a,pathname:"commissions/preview/requests/"+"c".repeat(24)+".json"},sandbox],hasMore:false}:{blobs:[a,sandbox,{...a,pathname:"commissions/rate/"+"d".repeat(64)+".json"},{...a,pathname:"commissions/requests/nested/"+"e".repeat(24)+".json"}],hasMore:true,cursor:"next"};
 });
 assert.equal(response.status,200);expectPrivateHeaders(response);
 assert.deepEqual(await response.json(),{total:2,newestUploadedAt:"2026-12-26T20:35:53.000Z"});
 assert.deepEqual(calls,[{prefix:"commissions/requests/",limit:1000},{prefix:"commissions/requests/",limit:1000,cursor:"next"}]);
});
test("prelaunch UTC cutoff excludes sandbox; exactly-at-cutoff retained",async()=>{
 assert.deepEqual(await commissionAggregate(async()=>({blobs:[sandbox],hasMore:false})),{total:0,newestUploadedAt:null});
 const nearby=rec("d".repeat(24),"2026-12-26T20:35:42.000Z");
 assert.deepEqual(await commissionAggregate(async()=>({blobs:[sandbox,nearby],hasMore:false})),{total:1,newestUploadedAt:"2026-12-26T20:35:42.000Z"});
});
test("storage and incomplete pagination fail closed, no partial totals or exception details",async()=>{
 for(const list of [async()=>{throw Error("secret data")},async()=>({blobs:[a],hasMore:true}),async()=>({blobs:[a],hasMore:true,cursor:"loop"}),async()=>({blobs:[{...a,uploadedAt:new Date("bad")}],hasMore:false})]){
  const response=await commissionStatusResponse(request("Bearer "+token),true,hash,list);
  assert.equal(response.status,503);assert.deepEqual(await response.json(),{error:"Status unavailable"});expectPrivateHeaders(response);
 }
 let calls=0;const exhausted=await commissionStatusResponse(request("Bearer "+token),true,hash,async()=>({blobs:[a],hasMore:true,cursor:String(++calls)}));
 assert.equal(exhausted.status,503);assert.equal(calls,20);
});
test("future preview writes/rate limits isolated; original live path and form receipt preserved",async()=>{
 const data=validateCommission({name:"Example",email:"example@example.test",type:"Phone wallpaper",device:"iPhone",budget:"",deadline:"",details:"An original landscape with a blue ocean.",website:"",consent:true});
 const files=new Map(),write=async(path,value)=>{if(files.has(path))throw Error("exists");files.set(path,value)};
 const preview=await storeCommission(data,"192.0.2.1","test-secret",write,0,"preview");
 const live=await storeCommission(data,"192.0.2.1","test-secret",write,0,"production");
 assert.equal(preview.status,"accepted");assert.equal(live.status,"accepted");
 assert.match(preview.receipt,/^[0-9a-f]{24}$/);assert.match(live.receipt,/^[0-9a-f]{24}$/);
 assert(files.has("commissions/preview/requests/"+preview.receipt+".json"));
 assert(files.has("commissions/requests/"+live.receipt+".json"));
 assert([...files.keys()].some(p=>p.startsWith("commissions/preview/rate/")));
 assert([...files.keys()].some(p=>p.startsWith("commissions/rate/")));
 assert.equal((await storeCommission(data,"192.0.2.1","test-secret",write,1,"preview")).status,"limited");
});