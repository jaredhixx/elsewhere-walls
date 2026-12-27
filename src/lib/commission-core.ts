import { createHmac, randomBytes } from "node:crypto";
export const TYPES=["Phone wallpaper","Desktop wallpaper","Matching wallpaper set","Other original art"] as const;
export const DEVICES=["iPhone","Android phone","Desktop / laptop","Tablet","Other / multiple devices"] as const;
export type Commission={name:string;email:string;type:string;device:string;budget:string;deadline:string;details:string;consent:true};
const text=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length<=max?v.trim():null;
export function validateCommission(raw:unknown):Commission|null{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const o=raw as Record<string,unknown>;
 const name=text(o.name,80),email=text(o.email,180),type=text(o.type,80),device=text(o.device,80),budget=text(o.budget,60),deadline=text(o.deadline,80),details=text(o.details,2000);
 if(o.website!==""||o.consent!==true||!name||!email||!/^\S+@\S+\.\S+$/.test(email)||!type||!TYPES.some(x=>x===type)||!device||!DEVICES.some(x=>x===device)||budget===null||deadline===null||!details||details.length<20)return null;
 return {name,email,type,device,budget,deadline,details,consent:true};
}
export const commissionReceipt=()=>randomBytes(12).toString("hex");
export type CommissionEnvironment="production"|"preview";
const commissionPrefix=(environment:CommissionEnvironment)=>environment==="production"?"commissions/":"commissions/preview/";
export function commissionRatePath(secret:string,scope:string,now=Date.now(),environment:CommissionEnvironment="production"){
 const hash=createHmac("sha256",secret).update(scope+"|"+Math.floor(now/900000)).digest("hex");
 return commissionPrefix(environment)+"rate/"+hash+".json";
}
export type CommissionStore=(path:string,value:string)=>Promise<void>;
export async function storeCommission(data:Commission,ip:string,secret:string,write:CommissionStore,now=Date.now(),environment:CommissionEnvironment="production"){
 const receipt=commissionReceipt();
 const receivedAt=new Date(now).toISOString();
 const rate=commissionRatePath(secret,ip,now,environment);
 try{await write(rate,JSON.stringify({createdAt:receivedAt}))}
 catch{return {status:"limited" as const}}
 try{await write(commissionPrefix(environment)+"requests/"+receipt+".json",JSON.stringify({receipt,receivedAt,...data}));return {status:"accepted" as const,receipt}}
 catch{return {status:"unavailable" as const}}
}
