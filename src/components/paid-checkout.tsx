"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {premiumEvent} from "@/lib/premium-analytics";
export default function PaidCheckout({enabled,sandbox,sku="dark-fantasy-space",priceLabel="$1.99",compact=false}:{enabled:boolean;sandbox:boolean;sku?:string;priceLabel?:string;compact?:boolean}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{const sync=()=>{setBusy(false);setError(new URLSearchParams(window.location.search).get("checkout")==="unavailable")};sync();window.addEventListener("pageshow",sync);return()=>window.removeEventListener("pageshow",sync)},[]);
 return <div className="paid-action">
  <form action="/api/checkout" method="post" onSubmit={event=>{if(busy||!enabled){event.preventDefault();return}premiumEvent("checkout_intent",{mode:sandbox?"sandbox":"production",collection:sku});setBusy(true)}}>
   <input type="hidden" name="sku" value={sku}/>
   <button className="primary-link paid-buy" type="submit" disabled={!enabled||busy}>{busy?"Opening secure checkout…":enabled?sandbox?"Test "+priceLabel:compact?"Buy — "+priceLabel:"Buy collection — "+priceLabel:compact?"Coming soon":priceLabel+" · Coming soon"}<span aria-hidden="true">↗</span></button>
  </form>
  <p className="download-note" aria-live="polite">{error?"Checkout couldn't open. No payment was taken by this site; please try again or resume an existing purchase.":enabled?"Secure Square checkout · Download after payment verification":"Checkout is being prepared. No payment can be taken yet."}</p>
  {!compact&&<Link className="resume-link" href="/purchase/resume">Already purchased? Resume download ↗</Link>}
 </div>
}
