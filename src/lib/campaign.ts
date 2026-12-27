export const CAMPAIGNS=["tiktok","elsewherewalls","elsewherearchives","elsewherefinds","dark-fantasy-space","the-lanternwood","all-two-bundle"] as const;
export type Campaign=(typeof CAMPAIGNS)[number];
const KEY="elsewhere-tiktok-campaign-v1";
const allowed=(v:unknown):v is Campaign=>typeof v==="string"&&(CAMPAIGNS as readonly string[]).includes(v);
export function campaignFromSearch(search:string):Campaign|null{
 const q=new URLSearchParams(search);
 if(q.get("utm_source")?.toLowerCase()!=="tiktok")return null;
 const value=q.get("utm_campaign")?.toLowerCase().replace(/_/g,"-");
 return allowed(value)?value:"tiktok";
}
export function rememberCampaign(value:Campaign){if(!allowed(value))return;try{sessionStorage.setItem(KEY,value)}catch{/* storage unavailable */}}
export function readCampaign():Campaign|null{try{const direct=campaignFromSearch(location.search);if(direct){rememberCampaign(direct);return direct}const existing=sessionStorage.getItem(KEY);return allowed(existing)?existing:null}catch{return null}}
export function safeStoreAnalyticsURL(raw:string):string|null{try{const u=new URL(raw);const allowedPath=u.pathname==="/"||(/^\/collections\/[a-z0-9-]+\/?$/.test(u.pathname)&&allowed(u.pathname.split("/")[2])&&["dark-fantasy-space","the-lanternwood","all-two-bundle"].includes(u.pathname.split("/")[2]));if(!allowedPath)return null;u.search="";u.hash="";return u.toString()}catch{return null}}
