import {test} from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {PACK_IDS,BUNDLE_ID,findProduct,entitledTo} from "../src/lib/product-contract.ts";
import {sessionFor,checkoutRequest,verifySquarePayment,sealRecovery,readRecovery,recoverVerifiedSession,RECOVERY_MS,SESSION_MS,readSession} from "../src/lib/paid-checkout-core.ts";
import {submittedProduct,startCheckout} from "../src/lib/checkout-start-core.ts";
import {privateManifest} from "../src/lib/private-asset-manifest.ts";
import {allProductAssets,selectDownloadAsset,authorizeAsset,validPrivateAsset} from "../src/lib/private-asset-core.ts";
const now=Date.now(),attempt="a".repeat(32),locationId="location_1",secret="s".repeat(64),mode="sandbox";
const config={origin:"https://example.test",locationId,supportEmail:"support@example.test",cookieSecret:secret,mode};
const session=sku=>sessionFor(attempt,"order_1",locationId,mode,now,sku);
const money=amount=>({amount,currency:"USD"});
function fixture(sku){
 const p=findProduct(sku),s=session(sku);
 const order={id:s.orderId,reference_id:attempt,location_id:locationId,state:"OPEN",line_items:[{name:p.squareName,quantity:"1",base_price_money:money(p.priceCents)}],total_money:money(p.priceCents),total_tax_money:money(0),tenders:[{payment_id:"payment_1",amount_money:money(p.priceCents)}]};
 const payment={id:"payment_1",order_id:s.orderId,location_id:locationId,amount_money:money(p.priceCents),total_money:money(p.priceCents),status:"COMPLETED"};
 const transport=async path=>path.includes("/orders/")?{order}:{payment};return {s,order,payment,transport};
}
const asset=(path,mime="application/zip")=>({path,bytes:100,sha256:"a".repeat(64),mime});
const manifest=Object.fromEntries(PACK_IDS.map(id=>[id,{zip:asset("paid/"+id+".zip"),images:{first:asset("paid/"+id+"/first.png","image/png")}}]));
test("both immutable pack prices; one bundle price and entitlements",async()=>{
 for(const sku of PACK_IDS){const p=findProduct(sku);assert.equal(p.priceCents,199);assert.deepEqual(p.entitlements,[sku]);const f=fixture(sku);assert.equal((await verifySquarePayment(f.s,f.transport)).status,"paid")}
 const p=findProduct(BUNDLE_ID);assert.equal(p.priceCents,349);assert.deepEqual(p.entitlements,PACK_IDS);const f=fixture(BUNDLE_ID);assert.equal((await verifySquarePayment(f.s,f.transport)).status,"paid");
 for(const sku of [...PACK_IDS,BUNDLE_ID]){const p=findProduct(sku),req=checkoutRequest(attempt,locationId,config.origin,config.supportEmail,sku);assert.equal(req.order.line_items[0].name,p.squareName);assert.equal(req.order.line_items[0].base_price_money.amount,p.priceCents);assert.equal(req.order.reference_id,attempt);}
 assert.equal(findProduct("__proto__"),null);assert.equal(findProduct("unknown"),null);
});
test("cross-SKU same price and bundle mismatch denied",async()=>{
 const f=fixture("dark-fantasy-space");
 assert.equal((await verifySquarePayment(session("the-lanternwood"),f.transport)).status,"invalid");
 assert.equal((await verifySquarePayment(session(BUNDLE_ID),f.transport)).status,"invalid");
 const bundle=fixture(BUNDLE_ID);bundle.order.line_items[0].base_price_money=money(199);assert.equal((await verifySquarePayment(bundle.s,bundle.transport)).status,"invalid");
});
test("pre-existing purchase cookie and name compatible unchanged",async()=>{
 const old={attempt,orderId:"order_1",sku:"dark-fantasy-space",locationId,mode,createdAt:now,expiresAt:now+SESSION_MS};
 const body=Buffer.from(JSON.stringify(old)).toString("base64url");
 const signed=body+"."+createHmac("sha256",secret).update(body).digest("base64url");
 assert.deepEqual(readSession(signed,secret,{attempt,locationId,mode},now),old);
 assert.equal(findProduct(old.sku).squareName,"Elsewhere Walls \u2014 Dark Fantasy Space");
 assert.equal((await verifySquarePayment(old,fixture(old.sku).transport)).status,"paid");
});
test("checkout actual orchestration preflight before provider and allowlisted form selection",async()=>{
 assert.equal(submittedProduct([]),"dark-fantasy-space");assert.equal(submittedProduct([BUNDLE_ID]),BUNDLE_ID);
 for(const values of [[""],["unknown"],["__proto__"],["the-lanternwood","the-lanternwood"],[{}]])assert.equal(submittedProduct(values),null);
 let calls=0;await assert.rejects(()=>startCheckout(BUNDLE_ID,config,async()=>{throw Error("missing")},async()=>{calls++;return {}}));assert.equal(calls,0);
 const phases=[];const result=await startCheckout(BUNDLE_ID,config,async sku=>assert.equal(sku,BUNDLE_ID),async(path,init)=>{calls++;assert.equal(path,"/v2/online-checkout/payment-links");assert.equal(JSON.parse(init.body).order.line_items[0].base_price_money.amount,349);return {payment_link:{order_id:"order_1",url:"https://sandbox.square.link/u/test"}}},phase=>phases.push(phase));
 assert.equal(calls,1);assert.equal(result.redirect,"https://sandbox.square.link/u/test");assert.equal(readSession(result.cookie,secret,{attempt:result.attempt,locationId,mode}).sku,BUNDLE_ID);
 assert.deepEqual(phases,["private-pack","square-create","square-response","session","trusted-host"]);
});
test("bundle grants both exact assets; single never grants others; reject paths and unknown image IDs",async()=>{
 assert.equal(allProductAssets(BUNDLE_ID,manifest).length,4);assert.equal(allProductAssets("dark-fantasy-space",manifest).length,2);
 for(const sku of PACK_IDS){assert.equal(entitledTo(BUNDLE_ID,sku),true);assert.equal(selectDownloadAsset(session(BUNDLE_ID),sku,"first",manifest).mime,"image/png");assert.equal(selectDownloadAsset(session(BUNDLE_ID),sku,null,manifest).mime,"application/zip");}
 assert.equal(selectDownloadAsset(session("dark-fantasy-space"),null,null,manifest).path,"paid/dark-fantasy-space.zip");
 assert.equal(selectDownloadAsset(session(BUNDLE_ID),null,null,manifest),null);
 for(const pack of ["the-lanternwood","../dark-fantasy-space","__proto__","",BUNDLE_ID])assert.equal(selectDownloadAsset(session("dark-fantasy-space"),pack,null,manifest),null);
 for(const image of ["../first","__proto__","first.png","",null])if(image!==null)assert.equal(selectDownloadAsset(session("dark-fantasy-space"),"dark-fantasy-space",image,manifest),null);
 let calls=0,mints=0;const f=fixture("dark-fantasy-space");const transport=async p=>{calls++;return f.transport(p)},mint=async a=>{mints++;return a.path};
 const denied=await authorizeAsset(f.s,"the-lanternwood","first",manifest,transport,mint,now);assert.notEqual(denied.status,"paid");assert.equal(calls,0);assert.equal(mints,0);
 assert.equal((await authorizeAsset(f.s,"dark-fantasy-space","first",manifest,transport,mint,now)).url,"paid/dark-fantasy-space/first.png");assert.equal(mints,1);
 f.payment.refund_ids=["r"];assert.notEqual((await authorizeAsset(f.s,"dark-fantasy-space","first",manifest,transport,mint,now)).status,"paid");assert.equal(mints,1);
 assert.notEqual((await authorizeAsset(f.s,"dark-fantasy-space","first",manifest,transport,mint,now+SESSION_MS)).status,"paid");assert.equal(mints,1);
});
test("private exact path, size, mime and host including individual images",()=>{
 const a=manifest["dark-fantasy-space"].images.first,meta={pathname:a.path,size:a.bytes,url:"https://abc123.private.blob.vercel-storage.com/"+a.path,contentType:a.mime};
 assert.equal(validPrivateAsset(meta,a),true);
 for(const change of [{pathname:"wrong"},{size:99},{contentType:"application/zip"},{url:"https://abc123.public.blob.vercel-storage.com/"+a.path},{url:"https://abc123.private.blob.vercel-storage.com/other.png"}])assert.equal(validPrivateAsset({...meta,...change},a),false);
 const zip=manifest["dark-fantasy-space"].zip;assert.equal(validPrivateAsset({...meta,pathname:zip.path,url:"https://abc123.private.blob.vercel-storage.com/"+zip.path,contentType:"application/x-zip-compressed"},zip),true);
});
test("encrypted recovery code restores only actual paid order, rejects tamper, expiry, cross mode, order ID",async()=>{
 const f=fixture(BUNDLE_ID),code=sealRecovery(f.s,secret,now),scope={locationId,mode};
 assert.match(code,/^EW1\.[A-Za-z0-9_-]+$/);assert.ok(!code.includes("order_1"));assert.notEqual(code,sealRecovery(f.s,secret,now));
 const regained=readRecovery(code,secret,scope,now+SESSION_MS);assert.equal(regained.sku,BUNDLE_ID);assert.equal(regained.expiresAt,now+2*SESSION_MS);
 let calls=0;const transport=async p=>{calls++;return f.transport(p)};
 for(const invalid of ["order_1","EW1.foo",code.slice(0,10)+"A"+code.slice(11),null])assert.equal(await recoverVerifiedSession(invalid,secret,scope,transport,now),null);
 assert.equal(calls,0);assert.equal(readRecovery(code,"z".repeat(64),scope,now),null);assert.equal(readRecovery(code,secret,{locationId:"other",mode},now),null);assert.equal(readRecovery(code,secret,{locationId,mode:"production"},now),null);assert.equal(readRecovery(code,secret,scope,now+RECOVERY_MS),null);
 assert.equal((await recoverVerifiedSession(code,secret,scope,transport,now)).sku,BUNDLE_ID);assert.equal(calls,2);f.payment.refunded_money=money(1);assert.equal(await recoverVerifiedSession(code,secret,scope,transport,now),null);
});
test("legacy Dark pack may access enhanced variant without losing original proof",()=>{
 const enhanced=asset("paid/dark-fantasy-space-enhanced-v1.zip");const catalog={...manifest,"dark-fantasy-space":{...manifest["dark-fantasy-space"],enhancedZip:enhanced}};
 const old=session("dark-fantasy-space");assert.equal(selectDownloadAsset(old,null,null,catalog).path,manifest["dark-fantasy-space"].zip.path);assert.deepEqual(selectDownloadAsset(old,"dark-fantasy-space",null,catalog,"enhanced"),enhanced);assert.equal(selectDownloadAsset(old,"dark-fantasy-space","first",catalog,"enhanced"),null);assert.equal(selectDownloadAsset(old,"dark-fantasy-space",null,catalog,"unknown"),null);assert.equal(selectDownloadAsset(session("the-lanternwood"),"dark-fantasy-space",null,catalog,"enhanced"),null);
});

test("complete dark-only two-pack manifest, exact legacy ZIP and immutable savings",()=>{
 assert.deepEqual(Object.keys(privateManifest),PACK_IDS);
 assert.equal(privateManifest["dark-fantasy-space"].zip.path,"paid/dark-fantasy-space-v1.zip");assert.equal(privateManifest["dark-fantasy-space"].zip.bytes,34342993);assert.equal(privateManifest["dark-fantasy-space"].zip.sha256,"80d6a489b597618f040c2340ca93b6cec0bd594359e7cd6f1123e6ebe67352d5");
 assert.equal(privateManifest["dark-fantasy-space"].enhancedZip.path,"paid/dark-fantasy-space-enhanced-v1.zip");assert.equal(privateManifest["dark-fantasy-space"].enhancedZip.sha256,"0863664e29d704685e83cb2cfb7145542f7a3dd14b638fd9e382a3b12dc12173");
 assert.equal(Object.keys(privateManifest["dark-fantasy-space"].images).length,9);for(const sku of ["the-lanternwood"])assert.equal(Object.keys(privateManifest[sku].images).length,6);
 assert.equal(privateManifest["the-lanternwood"].zip.bytes,27336181);assert.equal(privateManifest["the-lanternwood"].zip.sha256,"437b099fa569b82a1e1a4045649b4dd68f150c09a2daae856e5c51ab3a05b44f");
 const rows=allProductAssets(BUNDLE_ID,privateManifest);assert.equal(rows.length,18);assert.equal(new Set(rows.map(a=>a.path)).size,rows.length);assert.equal(new Set(rows.map(a=>a.sha256)).size,rows.length);
 for(const a of rows){assert.match(a.path,/^paid\/[a-z0-9-]+(?:\/[a-z0-9-]+)?\.(zip|jpg)$/);assert.ok(a.bytes>0);assert.match(a.sha256,/^[a-f0-9]{64}$/)}
 const bundle=findProduct(BUNDLE_ID);assert.equal(bundle.compositionVersion,"two-pack-v1");assert.equal(PACK_IDS.reduce((n,id)=>n+findProduct(id).priceCents,0)-bundle.priceCents,49);assert.ok(Object.isFrozen(bundle));assert.ok(Object.isFrozen(bundle.entitlements));
 assert.deepEqual(allProductAssets(BUNDLE_ID,{"dark-fantasy-space":privateManifest["dark-fantasy-space"]}),[]);
});
