"use client";
import {useRef,useState} from "react";
export default function RecoveryCode({code}:{code:string}){
 const field=useRef<HTMLTextAreaElement>(null),[status,setStatus]=useState("");
 async function copy(){
  try{await navigator.clipboard.writeText(code);setStatus("Recovery code copied.")}catch{field.current?.focus();field.current?.select();setStatus("Select and copy the recovery code.")}
 }
 return <details className="saving-help"><summary>Save your recovery code</summary><div className="saving-help-content" style={{display:"grid",gap:12}}>
 <p>This private code restores your verified purchase on another browser for one year from today. Keep it somewhere safe before closing this page. Do not post or share it; anyone with the code can recover the purchase.</p>
 <label htmlFor="recovery-code">Private recovery code</label><textarea ref={field} id="recovery-code" readOnly value={code} rows={3} spellCheck={false} autoComplete="off" style={{fontSize:16,width:"100%",color:"var(--foreground)",background:"var(--background)",border:"1px solid var(--border-strong)",padding:10}}/>
 <button type="button" className="studio-button" onClick={copy} style={{minHeight:44}}>Copy recovery code</button><p role="status">{status}</p></div></details>
}
