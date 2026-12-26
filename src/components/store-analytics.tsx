"use client";
import { Analytics } from "@vercel/analytics/next";
export default function StoreAnalytics(){return <Analytics beforeSend={event=>{try{const path=new URL(event.url).pathname;return path.startsWith("/purchase")||path.startsWith("/api/")?null:event}catch{return null}}}/>}