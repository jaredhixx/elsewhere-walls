"use client";
import { useState,type FormEvent } from "react";
import {premiumEvent} from "@/lib/premium-analytics";
const TYPES=["Phone wallpaper","Desktop wallpaper","Matching wallpaper set","Other original art"]; const DEVICES=["iPhone","Android phone","Desktop / laptop","Tablet","Other / multiple devices"];
export default function CommissionForm({enabled,compact=false}:{enabled:boolean;compact?:boolean}){
 const [busy,setBusy]=useState(false),[receipt,setReceipt]=useState(""),[error,setError]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
 e.preventDefault();if(!enabled||busy)return;
 const f=e.currentTarget,fd=new FormData(f);setBusy(true);setError("");
 try{
 const data=Object.fromEntries(fd);const res=await fetch("/api/commissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,consent:fd.get("consent")==="on"})});
 const body=await res.json();
 if(!res.ok||typeof body.receipt!=="string"){setError(body.error||"Your request wasn't saved. Please try again.");return}
 setReceipt(body.receipt);premiumEvent("commission_receipt");f.reset();
 }catch{setError("Your request wasn't saved. Please try again.")}finally{setBusy(false)}
 }
 return <section id={compact?undefined:"commissions"} className="commission-section" aria-labelledby="commission-title">
 <div>{!compact&&<p className="eyebrow">Made for you / Custom art</p>}<h2 id="commission-title">{compact?"Request a quote.":"Your own elsewhere."}</h2><p>Share your idea and budget. We will review and send a quote before any payment or work begins. Original artwork only.</p></div>
 {!enabled?<p className="commission-notice">Commission requests online are not open yet. For a paid custom quote, email <a href="mailto:contact.hixx@gmail.com">contact.hixx@gmail.com</a>.</p>:receipt?<div className="commission-notice" role="status"><strong>Request received.</strong><p>Keep this reference: {receipt}</p><p>No payment has been taken. The studio will review your request before sending a quote.</p></div>:<form className="commission-form" onSubmit={submit}>
 <div className="commission-pair"><label>Name<input name="name" required maxLength={80} autoComplete="name" /></label><label>Email<input name="email" type="email" required maxLength={180} autoComplete="email" /></label></div>
 <div className="commission-pair"><label>Request type<select name="type" required defaultValue=""><option value="" disabled>Select a type</option>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label><label>Device or use<select name="device" required defaultValue=""><option value="" disabled>Select a device</option>{DEVICES.map(d=><option key={d}>{d}</option>)}</select></label></div>
 <div className="commission-pair"><label>Budget (optional)<input name="budget" maxLength={60} placeholder="e.g. $25-50 USD" /></label><label>Deadline (optional)<input name="deadline" maxLength={80} placeholder="e.g. flexible" /></label></div>
 <label>Tell us about the world you imagine<textarea name="details" required minLength={20} maxLength={2000} rows={5} placeholder="Mood, colors, scenery, or an original idea..." /></label>
 <div className="commission-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label></div>
 <label className="commission-consent"><input type="checkbox" name="consent" required/> <span>I agree to share these details privately with the studio so they can review and respond to my commission request. No payment is required to submit.</span></label>
 {error&&<p role="alert" className="commission-notice">{error}</p>}<button className="studio-button" disabled={busy}>{busy?"Sending request...":"Request a quote"}</button>
 </form>}</section>
}
