"use client";
import {track} from "@vercel/analytics";
import {readCampaign} from "@/lib/campaign";
const COLLECTIONS=["dark_fantasy_space","dark-fantasy-space","the-lanternwood","all-two-bundle","custom_art"] as const;
export function premiumEvent(event:"premium_impression"|"premium_gallery"|"checkout_intent"|"commission_receipt",properties:Record<string,string>={}){
 try{
  const collection=event==="commission_receipt"?"custom_art":(COLLECTIONS as readonly string[]).includes(properties.collection)?properties.collection:"dark_fantasy_space";
  const safe:Record<string,string>={collection};
  if(["sandbox","production"].includes(properties.mode))safe.mode=properties.mode;
  if(["arrow","thumbnail","keyboard","swipe","all_images"].includes(properties.method))safe.method=properties.method;
  const campaign=readCampaign();if(campaign)safe.campaign=campaign;
  track(event,safe);
 }catch{/* analytics must never interrupt a visitor */}
}
