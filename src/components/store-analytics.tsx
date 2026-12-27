"use client";
import {Analytics} from "@vercel/analytics/next";
import {safeStoreAnalyticsURL} from "@/lib/campaign";
export default function StoreAnalytics(){return <Analytics beforeSend={event=>{const url=safeStoreAnalyticsURL(event.url);return url?{...event,url}:null}}/>}
