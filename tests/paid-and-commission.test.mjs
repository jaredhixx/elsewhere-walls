import { test } from 'node:test';
import assert from 'node:assert/strict';
import {sealSession,readSession,sessionFor,cookieName,checkoutRequest,verifySquarePayment,authorizeDownload,PRODUCT_NAME,SESSION_MS,trustedSquareCheckoutUrl,checkoutModeAllowed} from '../src/lib/paid-checkout-core.ts';
import {validateCommission,commissionRatePath,commissionReceipt,storeCommission} from '../src/lib/commission-core.ts';
const now=Date.now(),attempt='a'.repeat(32),secret='a'.repeat(64),locationId='location_1',mode='sandbox';
const session=sessionFor(attempt,'order_1',locationId,mode,now),scope={attempt,locationId,mode};
const m=amount=>({amount,currency:'USD'});
function fixture(){
 const order={id:'order_1',reference_id:attempt,location_id:locationId,state:'OPEN',line_items:[{name:PRODUCT_NAME,quantity:'1',base_price_money:m(199)}],total_money:m(199),total_tax_money:m(0),tenders:[{payment_id:'payment_1',amount_money:m(199)}]};
 const payment={id:'payment_1',order_id:'order_1',location_id:locationId,amount_money:m(199),total_money:m(199),status:'COMPLETED'};
 const transport=async p=>p.includes('/orders/')?{order}:{payment};
 return {order,payment,transport};
}
test('purchase session binding and expiry',()=>{const raw=sealSession(session,secret);assert.deepEqual(readSession(raw,secret,scope,now),session);for(const invalid of [undefined,raw+'x','bad'])assert.equal(readSession(invalid,secret,scope,now),null);assert.equal(readSession(raw,secret,{...scope,mode:'production'},now),null);assert.equal(readSession(raw,secret,{...scope,attempt:'b'.repeat(32)},now),null);assert.equal(readSession(raw,secret,scope,now+SESSION_MS),null);assert.notEqual(cookieName(attempt),cookieName('b'.repeat(32)));});
test('server fixed pricing and safe provider URL',()=>{const r=checkoutRequest(attempt,locationId,'https://example.test','support@example.test');assert.equal(r.order.line_items[0].base_price_money.amount,199);assert.equal(r.idempotency_key,attempt);assert.equal(r.order.reference_id,attempt);assert.throws(()=>trustedSquareCheckoutUrl('https://squareup.com.attacker.test'));assert.throws(()=>trustedSquareCheckoutUrl('http://square.link'));});
test('verified payment and tax',async()=>{const f=fixture();assert.equal((await verifySquarePayment(session,f.transport)).status,'paid');f.order.total_tax_money=m(20);f.order.total_money=m(219);f.order.tenders[0].amount_money=m(219);f.payment.amount_money=m(219);f.payment.total_money=m(219);assert.equal((await verifySquarePayment(session,f.transport)).status,'paid')});
for(const [label,modify,status] of [
 ['wrong amount',f=>f.order.line_items[0].base_price_money=m(1),'invalid'],
 ['wrong currency',f=>f.payment.total_money={amount:199,currency:'EUR'},'invalid'],
 ['wrong location',f=>f.order.location_id='other','invalid'],
 ['wrong product',f=>f.order.line_items[0].name='other','invalid'],
 ['pending',f=>f.order.tenders=[],'pending'],
 ['not completed',f=>f.payment.status='APPROVED','pending'],
 ['canceled',f=>f.payment.status='CANCELED','invalid'],
 ['refunded',f=>f.payment.refunded_money=m(199),'refunded'],
 ['partial refund',f=>f.payment.refunded_money=m(1),'refunded'],
 ['spoofed order',f=>f.order.reference_id='b'.repeat(32),'invalid']
])test(label,async()=>{const f=fixture();modify(f);assert.equal((await verifySquarePayment(session,f.transport)).status,status)});
test('no session no API or mint; recheck each download',async()=>{const f=fixture();let calls=0,mints=0;const t=async p=>{calls++;return f.transport(p)},mint=async()=>String(++mints);assert.equal((await authorizeDownload(null,t,mint)).status,'no-session');assert.equal(calls,0);assert.equal((await authorizeDownload(session,t,mint,now+SESSION_MS)).status,'no-session');assert.equal(calls,0);assert.equal((await authorizeDownload(session,t,mint,now)).url,'1');assert.equal((await authorizeDownload(session,t,mint,now)).url,'2');assert.equal(calls,4);f.payment.refund_ids=['r'];assert.equal((await authorizeDownload(session,t,mint,now)).status,'refunded');assert.equal(mints,2)});
const request={name:'Example',email:'example@example.test',type:'Phone wallpaper',device:'iPhone',budget:'$25',deadline:'Flexible',details:'An original landscape with a blue ocean.',website:'',consent:true};
test('commission validation consent, honeypot and max length',()=>{assert.equal(validateCommission(request).email,request.email);for(const patch of [{website:'bot'},{consent:false},{details:'short'},{email:'bad'},{name:'a'.repeat(81)},{type:'unknown'}])assert.equal(validateCommission({...request,...patch}),null);assert.equal(validateCommission({...request,budget:'',deadline:''}).budget,'')});
test('commission receipt and rate markers',()=>{assert.match(commissionReceipt(),/^[0-9a-f]{24}$/);assert.notEqual(commissionReceipt(),commissionReceipt());const x=commissionRatePath(secret,'192.0.2.1',0);assert.ok(!x.includes('192.0.2.1'));assert.equal(commissionRatePath(secret,'192.0.2.1',10),x);assert.notEqual(commissionRatePath(secret,'192.0.2.1',900000),x)});

test('commission private write success, duplicate limit and failure',async()=>{
 const data=validateCommission(request),files=new Map(),write=async(path,value)=>{if(files.has(path))throw Error('conflict');files.set(path,value)};
 const accepted=await storeCommission(data,'192.0.2.10',secret,write,0);assert.equal(accepted.status,'accepted');
 assert.equal(files.size,2);const record=JSON.parse(files.get('commissions/requests/'+accepted.receipt+'.json'));assert.equal(record.email,data.email);
 const marker=[...files.entries()].find(([p])=>p.startsWith('commissions/rate/'))[1];assert.ok(!marker.includes(data.email));assert.ok(!marker.includes('192.0.2.10'));
 assert.equal((await storeCommission(data,'192.0.2.10',secret,write,10)).status,'limited');assert.equal(files.size,2);
 const fail=async(path,value)=>{if(path.startsWith('commissions/requests/'))throw Error('write failed');await write(path,value)};
 assert.equal((await storeCommission(data,'192.0.2.11',secret,fail,10)).status,'unavailable');
});
test('deployment mode guard prevents preview real payments',()=>{assert.equal(checkoutModeAllowed('production','preview'),false);assert.equal(checkoutModeAllowed('production',undefined),false);assert.equal(checkoutModeAllowed('production','development'),false);assert.equal(checkoutModeAllowed('sandbox','preview'),true);assert.equal(checkoutModeAllowed('sandbox',undefined),true);assert.equal(checkoutModeAllowed('sandbox','production'),false);assert.equal(checkoutModeAllowed('production','production'),true);assert.equal(checkoutModeAllowed('invalid','preview'),false)});