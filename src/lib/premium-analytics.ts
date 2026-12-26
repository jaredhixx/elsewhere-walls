"use client";
import {track} from "@vercel/analytics";
export function premiumEvent(event:"premium_impression"|"premium_gallery"|"checkout_intent"|"commission_receipt",properties:Record<string,string>={}){
 try{
 track(event,{collection:event==="commission_receipt"?"custom_art":"dark_fantasy_space",...properties});
 }catch{/* analytics must never interrupt a visitor */}
}
