import "server-only";
import { put } from "@vercel/blob";
import { storeCommission, type Commission } from "./commission-core";
export function commissionConfig(){
 const origin=process.env.ELSEWHERE_SITE_ORIGIN,secret=process.env.ELSEWHERE_CHECKOUT_SECRET;
 if(process.env.ELSEWHERE_COMMISSIONS_ENABLED!=="true"||!origin||!secret||secret.length<32)return null;
 try{if(new URL(origin).origin!==origin||!origin.startsWith("https://"))return null}catch{return null}
 if(!process.env.BLOB_READ_WRITE_TOKEN&&!(process.env.VERCEL_OIDC_TOKEN&&process.env.BLOB_STORE_ID))return null;
 return {origin,secret};
}
export async function submitCommission(data:Commission,ip:string,secret:string){
 return storeCommission(data,ip,secret,async(path,value)=>{
  await put(path,value,{access:"private",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});
 },Date.now(),process.env.VERCEL_ENV==="production"?"production":"preview");
}