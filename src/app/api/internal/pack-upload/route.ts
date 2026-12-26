import "server-only";
import {NextRequest} from "next/server";
import {BlobNotFoundError,head,get,issueSignedToken,presignUrl} from "@vercel/blob";
import {allowedDeployment,authorized,headers,parseUpload,signOptions,handleAuthorizedUpload,readBoundedJson,type UploadOps} from "@/lib/temp-pack-upload-core";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
const deny=(status:number)=>Response.json({ok:false},{status,headers});
const storage:UploadOps={
 async exists(path){try{await head(path,{abortSignal:AbortSignal.timeout(15_000)});return true}catch(error){if(error instanceof BlobNotFoundError)return false;throw error}},
 async mint(asset,now){const {delegate,url}=signOptions(asset,now);const token=await issueSignedToken({...delegate,operations:[...delegate.operations],abortSignal:AbortSignal.timeout(15_000)});const {presignedUrl}=await presignUrl(token,url);return presignedUrl},
 async getPrivate(path){const blob=await get(path,{access:"private",useCache:false,abortSignal:AbortSignal.timeout(90_000)});return blob?.statusCode===200?{...blob.blob,stream:blob.stream}:null}
};
export async function POST(req:NextRequest){
 // Never expose a route on development, preview, a different host, or after the
 // hard expiry, even if a historic deployment is later re-promoted.
 if(!allowedDeployment(process.env,req.nextUrl.href,req.headers.get("host"),req.headers.get("x-forwarded-host"),req.headers.get("origin"),Date.now())||!authorized(req.headers.get("authorization")))return deny(404);
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return deny(400);
 const parsed=parseUpload(await readBoundedJson(req));if(!parsed)return deny(400);
 const result=await handleAuthorizedUpload(parsed,storage);
 return Response.json(result.body,{status:result.status,headers});
}
