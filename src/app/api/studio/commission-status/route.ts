import "server-only";
import {list} from "@vercel/blob";
import {commissionStatusResponse,isProductionCommissionMonitor} from "@/lib/commission-status-core";

export const runtime="nodejs";
export const dynamic="force-dynamic";

// SHA-256 of a separately stored random 256-bit bearer token. No raw token is
// embedded in source, browser bundles, URLs, environment prompts or responses.
// Rotate by replacing this hash and redeploying, or override in Production only.
const monitorHash="91955844ac06c791fa66a9ac42a1524e15ea734170baef3cd83e1f6eb3d26f64";

export async function GET(request:Request){
 return commissionStatusResponse(request,isProductionCommissionMonitor(process.env.VERCEL,process.env.VERCEL_ENV),
  process.env.ELSEWHERE_COMMISSION_STATUS_TOKEN_SHA256??monitorHash,
  async options=>list(options));
}