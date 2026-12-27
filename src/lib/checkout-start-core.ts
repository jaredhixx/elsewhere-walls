import {findProduct,type ProductId} from "./product-contract.ts";
import {checkoutRequest,newAttempt,sessionFor,trustedSquareCheckoutUrl,sealSession,type Mode,type SquareTransport} from "./paid-checkout-core.ts";
export function submittedProduct(values:readonly unknown[]):ProductId|null{
 if(values.length===0)return "dark-fantasy-space"; // legacy form had no SKU
 if(values.length!==1)return null;
 return findProduct(values[0])?.id??null;
}
type StartConfig={origin:string;locationId:string;supportEmail:string;cookieSecret:string;mode:Mode};
export async function startCheckout(sku:ProductId,config:StartConfig,ensure:(sku:ProductId)=>Promise<void>,transport:SquareTransport,report:(phase:string)=>void=()=>{}){
 if(!findProduct(sku))throw Error("Unknown product");
 report("private-pack");await ensure(sku);
 report("square-create");const attempt=newAttempt();
 const result=await transport("/v2/online-checkout/payment-links",{method:"POST",body:JSON.stringify(checkoutRequest(attempt,config.locationId,config.origin,config.supportEmail,sku))}) as {payment_link?:{order_id?:string;url?:string}};
 report("square-response");const orderId=result.payment_link?.order_id,url=result.payment_link?.url;
 if(!orderId||!url)throw Error("Missing checkout link");
 report("session");const session=sessionFor(attempt,orderId,config.locationId,config.mode,Date.now(),sku);
 report("trusted-host");const redirect=trustedSquareCheckoutUrl(url,config.mode);
 return {attempt,redirect,cookie:sealSession(session,config.cookieSecret)};
}
