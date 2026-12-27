import "server-only";
import { head, issueSignedToken, presignUrl } from "@vercel/blob";
import { paidCollection } from "./paid-collection";
import { privateManifest } from "./private-asset-manifest";
import { allProductAssets, validPrivateAsset, type PrivateAsset } from "./private-asset-core";
import type { ProductId } from "./product-contract";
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
 if(!res.ok){console.warn("[checkout] square response",{status:res.status,mode:config.mode});throw Error("Square request failed");}
 return res.json();
 };
}
async function ensureAsset(asset:PrivateAsset){
 const meta=await head(asset.path);
 if(!validPrivateAsset(meta,asset))throw Error("Private asset not configured");
}
export async function ensureProductAssets(sku:ProductId){
 const assets=allProductAssets(sku,privateManifest);
 if(!assets.length)throw Error("Private collection not configured");
 // Refuse the checkout before Square link creation if any promised file is unavailable.
 await Promise.all(assets.map(ensureAsset));
}
export async function mintPrivateAsset(asset:PrivateAsset){
 await ensureAsset(asset);
 const expires=Date.now()+SIGNED_LINK_MS;
 const token=await issueSignedToken({pathname:asset.path,operations:["get"],validUntil:expires});
 const {presignedUrl}=await presignUrl(token,{operation:"get",pathname:asset.path,access:"private",validUntil:expires});
 const u=new URL(presignedUrl);
 if(u.protocol!=="https:"||u.username||u.password||u.port||!/^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/.test(u.hostname)||decodeURIComponent(u.pathname.slice(1))!==asset.path)throw Error("Invalid storage link");
 return u.toString();
}
// Preserve existing integration adapter names for the legacy collection.
export async function ensurePrivatePack(config:CheckoutConfig){await ensureAsset({...privateManifest["dark-fantasy-space"].zip,path:config.blobPath})}
export async function mintPrivateDownload(config:CheckoutConfig){return mintPrivateAsset({...privateManifest["dark-fantasy-space"].zip,path:config.blobPath})}