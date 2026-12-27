import {entitledTo,findProduct,isPackId,type PackId,type ProductId} from "./product-contract.ts";
import type {Session,SquareTransport} from "./paid-checkout-core.ts";
import {authorizeDownload} from "./paid-checkout-core.ts";
export type PrivateAsset={path:string;bytes:number;sha256:string;mime:"application/zip"|"image/png"|"image/jpeg"|"image/webp"};
export type PrivatePack={zip:PrivateAsset;enhancedZip?:PrivateAsset;images:Readonly<Record<string,PrivateAsset>>};
export type PrivateManifest=Readonly<Partial<Record<PackId,PrivatePack>>>;
export type AssetMeta={pathname:string;size:number;url:string;contentType:string};
export function validPrivateAsset(meta:AssetMeta,asset:PrivateAsset){
 try{const u=new URL(meta.url);
 const mimeOk=asset.mime==="application/zip"?["application/zip","application/x-zip-compressed"].includes(meta.contentType):meta.contentType===asset.mime;
 return meta.pathname===asset.path&&meta.size===asset.bytes&&mimeOk&&u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&/^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/.test(u.hostname)&&decodeURIComponent(u.pathname.slice(1))===asset.path;
 }catch{return false}
}
export function allProductAssets(sku:ProductId,manifest:PrivateManifest):PrivateAsset[]{
 const product=findProduct(sku);if(!product||product.entitlements.some(pack=>!manifest[pack]))return [];
 return product.entitlements.flatMap(pack=>{const p=manifest[pack]!;return [p.zip,...(p.enhancedZip?[p.enhancedZip]:[]),...Object.values(p.images)]});
}
export function selectDownloadAsset(session:Session|null,packValue:unknown,imageValue:unknown,manifest:PrivateManifest,variant:unknown=null):PrivateAsset|null{
 if(!session)return null;
 const pack=packValue===null||packValue===undefined?session.sku:packValue;
 if(!isPackId(pack)||!entitledTo(session.sku,pack))return null;const owned=manifest[pack];if(!owned)return null;
 if(variant!==null&&variant!==undefined){if(variant!=="enhanced"||imageValue!==null&&imageValue!==undefined)return null;return owned.enhancedZip??null;}
 if(imageValue===null||imageValue===undefined)return owned.zip;
 if(typeof imageValue!=="string"||!Object.prototype.hasOwnProperty.call(owned.images,imageValue))return null;
 return owned.images[imageValue];
}
export async function authorizeAsset(session:Session|null,pack:unknown,image:unknown,manifest:PrivateManifest,transport:SquareTransport,mint:(a:PrivateAsset)=>Promise<string>,now=Date.now(),variant:unknown=null){
 const asset=selectDownloadAsset(session,pack,image,manifest,variant);if(!asset)return {status:"no-session" as const};
 return authorizeDownload(session,transport,()=>mint(asset),now);
}
