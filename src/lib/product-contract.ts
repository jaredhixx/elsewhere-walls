export const PACK_IDS=Object.freeze(["dark-fantasy-space","the-lanternwood"] as const);
export type PackId=typeof PACK_IDS[number];
export const BUNDLE_ID="all-two-bundle";
export type ProductId=PackId|typeof BUNDLE_ID;
export const CURRENCY="USD";
export const PRODUCT_DEFINITIONS=Object.freeze({
 "dark-fantasy-space":{id:"dark-fantasy-space",title:"Dark Fantasy Space",squareName:"Elsewhere Walls \u2014 Dark Fantasy Space",priceCents:199,priceLabel:"$1.99",currency:CURRENCY,entitlements:["dark-fantasy-space"]},
 "the-lanternwood":{id:"the-lanternwood",title:"The Lanternwood",squareName:"Elsewhere Walls \u2014 The Lanternwood",priceCents:199,priceLabel:"$1.99",currency:CURRENCY,entitlements:["the-lanternwood"]},
 "all-two-bundle":{id:"all-two-bundle",title:"Dark Fantasy Duo",squareName:"Elsewhere Walls \u2014 Two Pack Bundle v1",priceCents:349,priceLabel:"$3.49",currency:CURRENCY,compositionVersion:"two-pack-v1",entitlements:PACK_IDS}
} as const);
for(const p of Object.values(PRODUCT_DEFINITIONS)){Object.freeze(p.entitlements);Object.freeze(p)}
export type ProductDefinition=typeof PRODUCT_DEFINITIONS[ProductId];
export function findProduct(id:unknown):ProductDefinition|null{
 return typeof id==="string"&&Object.prototype.hasOwnProperty.call(PRODUCT_DEFINITIONS,id)?PRODUCT_DEFINITIONS[id as ProductId]:null;
}
export function isPackId(id:unknown):id is PackId{return PACK_IDS.some(p=>p===id)}
export function entitledTo(product:unknown,pack:unknown):pack is PackId{
 const p=findProduct(product);return !!p&&isPackId(pack)&&(p.entitlements as readonly PackId[]).includes(pack);
}
