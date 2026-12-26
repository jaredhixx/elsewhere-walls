import "server-only";
import { head, issueSignedToken, presignUrl } from "@vercel/blob";
import { paidCollection } from "./paid-collection";
import { SIGNED_LINK_MS, checkoutModeAllowed, type Mode, type SquareTransport } from "./paid-checkout-core";

export type CheckoutConfig={origin:string;locationId:string;accessToken:string;cookieSecret:string;supportEmail:string;mode:Mode;blobPath:string;};
export function checkoutConfig():CheckoutConfig|null{
 if(process.env.ELSEWHERE_CHECKOUT_ENABLED!=="true")return null;
 const {SQUARE_LOCATION_ID:locationId,SQUARE_ACCESS_TOKEN:accessToken,ELSEWHERE_CHECKOUT_SECRET:cookieSecret,ELSEWHERE_SUPPORT_EMAIL:supportEmail,ELSEWHERE_SITE_ORIGIN:origin,SQUARE_ENVIRONMENT:mode,ELSEWHERE_PRIVATE_PACK_PATH:blobPath}=process.env;
 if(!locationId||!/^[A-Za-z0-9_-]{1,128}$/.test(locationId)||!accessToken||!cookieSecret||cookieSecret.length<32||!supportEmail||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)||!origin||!checkoutModeAllowed(mode,process.env.VERCEL_ENV)||blobPath!==paidCollection.privatePath)return null;
 try{const u=new URL(origin);if(u.protocol!=="https:"||u.origin!==origin||u.username||u.password)return null;if(mode==="production"&&!["https://elsewherewalls.com","https://www.elsewherewalls.com"].includes(origin))return null;}catch{return null}
 if(!process.env.BLOB_READ_WRITE_TOKEN&&!(process.env.VERCEL_OIDC_TOKEN&&process.env.BLOB_STORE_ID))return null;
 return {origin,locationId,accessToken,cookieSecret,supportEmail,mode,blobPath};
}
export function squareTransport(config:CheckoutConfig):SquareTransport{
 const base=config.mode==="sandbox"?"https://connect.squareupsandbox.com":"https://connect.squareup.com";
 return async(path,init)=>{
 if(!path.startsWith("/v2/"))throw Error("Invalid Square API path");
 const res=await fetch(base+path,{...init,cache:"no-store",signal:AbortSignal.timeout(15000),headers:{Authorization:"Bearer "+config.accessToken,"Square-Version":"2026-12-16","Content-Type":"application/json"}});
 if(!res.ok)throw Error("Square request failed");
 return res.json();
 };
}
export async function ensurePrivatePack(config:CheckoutConfig){
 const meta=await head(config.blobPath);
 const u=new URL(meta.url);
 if(meta.pathname!==config.blobPath||meta.size!==paidCollection.bytes||u.protocol!=="https:"||!u.hostname.endsWith(".private.blob.vercel-storage.com")||meta.contentType!=="application/zip")throw Error("Private pack not configured");
}
export async function mintPrivateDownload(config:CheckoutConfig){
 await ensurePrivatePack(config);
 const expires=Date.now()+SIGNED_LINK_MS;
 const token=await issueSignedToken({pathname:config.blobPath,operations:["get"],validUntil:expires});
 const {presignedUrl}=await presignUrl(token,{operation:"get",pathname:config.blobPath,access:"private",validUntil:expires});
 const u=new URL(presignedUrl);
 if(u.protocol!=="https:"||!u.hostname.endsWith(".private.blob.vercel-storage.com"))throw Error("Invalid storage link");
 return u.toString();
}
