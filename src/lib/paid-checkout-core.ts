import { createHmac, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv } from "node:crypto";
import {findProduct, entitledTo, CURRENCY, type ProductId, type PackId} from "./product-contract.ts";
export {CURRENCY};
export const SKU="dark-fantasy-space";
export const PRODUCT_NAME="Elsewhere Walls — Dark Fantasy Space";
export const PRICE_CENTS=199;

export const SESSION_MS=7*24*60*60*1000;
export const SIGNED_LINK_MS=5*60*1000;
export type Mode="sandbox"|"production";
/** Preview and local deployments may only use Square Sandbox. Production requires a confirmed Vercel production deployment. */
export function checkoutModeAllowed(mode:unknown,vercelEnv:string|undefined):mode is Mode{return mode==="sandbox" ? vercelEnv!=="production" : mode==="production" && vercelEnv==="production";}
export type Session={attempt:string;orderId:string;sku:ProductId;locationId:string;mode:Mode;createdAt:number;expiresAt:number};
export type SquareTransport=(path:string,init?:RequestInit)=>Promise<unknown>;
type JsonMap=Record<string,unknown>;
const obj=(v:unknown):JsonMap=>typeof v==="object"&&v!==null&&!Array.isArray(v)?v as JsonMap:{};
const integer=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
const money=(v:unknown):number|null=>{const x=obj(v);return x.currency===CURRENCY&&integer(x.amount)?x.amount:null};
const list=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
export const validAttempt=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{32}$/.test(x);
const validId=(x:unknown):x is string=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
export const newAttempt=()=>randomBytes(16).toString("hex");
export const cookieName=(attempt:string)=>"__Host-ew-purchase-"+attempt;
export function sealSession(session:Session,secret:string){
 if(secret.length<32)throw Error("Checkout not configured");
 const body=Buffer.from(JSON.stringify(session)).toString("base64url");
 return body+"."+createHmac("sha256",secret).update(body).digest("base64url");
}
export function readSession(raw:string|undefined,secret:string,expected:{attempt:string;locationId:string;mode:Mode},now=Date.now()):Session|null{
 if(!raw||raw.length>2500||secret.length<32||!validAttempt(expected.attempt))return null;
 const parts=raw.split(".");if(parts.length!==2||!parts.every(x=>/^[A-Za-z0-9_-]+$/.test(x)))return null;
 const [body,sig]=parts;
 const actual=Buffer.from(sig,"base64url"),desired=createHmac("sha256",secret).update(body).digest();
 if(actual.length!==desired.length||!timingSafeEqual(actual,desired))return null;
 try{
  const s=obj(JSON.parse(Buffer.from(body,"base64url").toString("utf8")));
  if(s.attempt!==expected.attempt||!findProduct(s.sku)||s.locationId!==expected.locationId||s.mode!==expected.mode||!validId(s.orderId)||!integer(s.createdAt)||!integer(s.expiresAt)||s.createdAt>now||s.expiresAt<=now||s.expiresAt-s.createdAt!==SESSION_MS)return null;
  return s as Session;
 }catch{return null}
}
export function sessionFor(attempt:string,orderId:string,locationId:string,mode:Mode,now=Date.now(),sku:ProductId=SKU):Session{
 if(!validAttempt(attempt)||!validId(orderId)||!validId(locationId)||!findProduct(sku))throw Error("Invalid checkout identifiers");
 return {attempt,orderId,sku,locationId,mode,createdAt:now,expiresAt:now+SESSION_MS};
}
export function trustedSquareCheckoutUrl(raw:string,mode:Mode){
 const u=new URL(raw),h=u.hostname.toLowerCase();
 const trusted=mode==="sandbox"?h==="sandbox.square.link":h==="square.link"||h==="checkout.square.site";
 if(u.protocol!=="https:"||u.username||u.password||u.port||!trusted)throw Error("Invalid checkout link");
 return u.toString();
}
export function validPrivatePack(meta:{pathname:string;size:number;url:string;contentType:string},expected:{path:string;bytes:number}){
 try{
 const u=new URL(meta.url);
 return meta.pathname===expected.path&&meta.size===expected.bytes&&u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&/^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/.test(u.hostname)&&["application/zip","application/x-zip-compressed"].includes(meta.contentType);
 }catch{return false}
}
export function checkoutRequest(attempt:string,locationId:string,origin:string,supportEmail:string,sku:ProductId=SKU){
 const product=findProduct(sku);if(!validAttempt(attempt)||!validId(locationId)||!product)throw Error("Invalid checkout identifiers");
 return {
 idempotency_key:attempt,
 order:{location_id:locationId,reference_id:attempt,line_items:[{name:product.squareName,quantity:"1",base_price_money:{amount:product.priceCents,currency:product.currency}}]},
 checkout_options:{redirect_url:origin+"/purchase/"+attempt,merchant_support_email:supportEmail,allow_tipping:false,ask_for_shipping_address:false,enable_coupon:false,enable_loyalty:false,accepted_payment_methods:{apple_pay:true,google_pay:true,cash_app_pay:true,afterpay_clearpay:false,bank_account:false}},
 };
}
export type Verification={status:"paid"|"pending"|"invalid"|"refunded"|"unavailable"};
/** Only a verified Square order and its single completed tender can unlock the fixed product. */
export async function verifySquarePayment(s:Session,transport:SquareTransport):Promise<Verification>{
 try{
 const product=findProduct(s.sku);if(!product)return {status:"invalid"};
 const order=obj(obj(await transport("/v2/orders/"+encodeURIComponent(s.orderId))).order);
 if(order.id!==s.orderId||order.reference_id!==s.attempt||order.location_id!==s.locationId||!["OPEN","COMPLETED"].includes(String(order.state)))return {status:"invalid"};
 const lines=list(order.line_items),item=obj(lines[0]);
 if(lines.length!==1||item.name!==product.squareName||item.quantity!=="1"||money(item.base_price_money)!==product.priceCents)return {status:"invalid"};
 const total=money(order.total_money),tax=order.total_tax_money===undefined?0:money(order.total_tax_money);
 if(total===null||tax===null||total!==product.priceCents+tax)return {status:"invalid"};
 if(list(order.refunds).length||list(order.returns).length)return {status:"refunded"};
 const tenders=list(order.tenders);if(!tenders.length)return {status:"pending"};
 if(tenders.length!==1)return {status:"invalid"};
 const tender=obj(tenders[0]);
 if(money(tender.amount_money)!==total||!validId(tender.payment_id))return {status:"invalid"};
 const payment=obj(obj(await transport("/v2/payments/"+encodeURIComponent(tender.payment_id))).payment);
 if(payment.id!==tender.payment_id||payment.order_id!==s.orderId||payment.location_id!==s.locationId||money(payment.amount_money)!==total||money(payment.total_money)!==total)return {status:"invalid"};
 if(list(payment.refund_ids).length||payment.refunded_money!==undefined&&money(payment.refunded_money)!==0)return {status:"refunded"};
 if(payment.status==="CANCELED"||payment.status==="FAILED")return {status:"invalid"};
 if(payment.status!=="COMPLETED")return {status:"pending"};
 return {status:"paid"};
 }catch{return {status:"unavailable"}}
}
/** Return authorization is reverified on every download; signed URL remains short-lived. */
export async function authorizeDownload(session:Session|null,transport:SquareTransport,mint:()=>Promise<string>,now=Date.now()):Promise<{status:Verification["status"]|"no-session";url?:string}>{
 if(!session||session.expiresAt<=now)return {status:"no-session"};
 const verified=await verifySquarePayment(session,transport);
 if(verified.status!=="paid")return verified;
 try{return {status:"paid",url:await mint()}}catch{return {status:"unavailable"}}
}

/** A recovery code is an encrypted, authenticated bearer secret, never a URL or order ID alone. */
export const RECOVERY_MS=365*24*60*60*1000;
type RecoveryClaim={attempt:string;orderId:string;sku:ProductId;locationId:string;mode:Mode;issuedAt:number;expiresAt:number};
function recoveryKey(secret:string){return createHmac("sha256",secret).update("elsewhere-recovery-v1").digest()}
export function sealRecovery(session:Session,secret:string,now=Date.now()){
 if(secret.length<32||!findProduct(session.sku))throw Error("Recovery unavailable");
 const claim:RecoveryClaim={attempt:session.attempt,orderId:session.orderId,sku:session.sku,locationId:session.locationId,mode:session.mode,issuedAt:now,expiresAt:now+RECOVERY_MS};
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",recoveryKey(secret),iv);cipher.setAAD(Buffer.from("ew-recovery-v1"));const ciphertext=Buffer.concat([cipher.update(JSON.stringify(claim),"utf8"),cipher.final()]);return "EW1."+Buffer.concat([iv,cipher.getAuthTag(),ciphertext]).toString("base64url");
}
export function readRecovery(raw:unknown,secret:string,expected:{locationId:string;mode:Mode},now=Date.now()):Session|null{
 if(typeof raw!=="string"||secret.length<32||raw.length>2500||!/^EW1\.[A-Za-z0-9_-]+$/.test(raw))return null;
 try{const data=Buffer.from(raw.slice(4),"base64url");if(data.length<29)return null;const decipher=createDecipheriv("aes-256-gcm",recoveryKey(secret),data.subarray(0,12));decipher.setAAD(Buffer.from("ew-recovery-v1"));decipher.setAuthTag(data.subarray(12,28));const s=obj(JSON.parse(Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString("utf8")));
 if(!validAttempt(s.attempt)||!validId(s.orderId)||!findProduct(s.sku)||s.locationId!==expected.locationId||s.mode!==expected.mode||!integer(s.issuedAt)||!integer(s.expiresAt)||s.issuedAt>now||s.expiresAt<=now||s.expiresAt-s.issuedAt!==RECOVERY_MS)return null;
 return sessionFor(s.attempt,s.orderId,expected.locationId,expected.mode,now,s.sku as ProductId);
 }catch{return null}
}
export async function recoverVerifiedSession(raw:unknown,secret:string,expected:{locationId:string;mode:Mode},transport:SquareTransport,now=Date.now()){
 const session=readRecovery(raw,secret,expected,now);if(!session)return null;
 return (await verifySquarePayment(session,transport)).status==="paid"?session:null;
}
/** Legacy no-query download still means the purchased pack, never the bundle or arbitrary path. */
export function resolveEntitledPack(session:Session|null,requested:unknown):PackId|null{
 if(!session)return null;const pack=requested===null||requested===undefined||requested===""?session.sku:requested;
 return entitledTo(session.sku,pack)?pack:null;
}