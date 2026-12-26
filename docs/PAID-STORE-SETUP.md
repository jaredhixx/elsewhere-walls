# Elsewhere Walls paid storefront setup (not deployed)
Product: Dark Fantasy Space, USD $1.99; nine original PNGs, 940/941 x 1672 px, exact ZIP 34,342,993 bytes, SHA256 80D6A489B597618F040C2340CA93B6CEC0BD594359E7CD6F1123E6EBE67352D5. Keep the master ZIP private, outside public and GitHub. Only reduced watermarked previews are in staging. Free Moonlit Meadows remains unchanged.

Owner setup, no secrets in chat:
1. Confirm production project belongs to commercial-capable Vercel Pro team, check included usage and spend controls. No upgrades/overages authorized.
2. In Square Developer Dashboard select/create app and Sandbox location. Retrieve sandbox token and location ID securely. No merchant product has to be manually listed. Verify tax treatment and a real support email.
3. In existing Vercel project connect private Blob storage, upload exact master as paid/dark-fantasy-space-v1.zip, application/zip, no suffix. Verify size/hash and anonymous unsigned URL denial. Keep access private.
4. Enter server-only environment variables in Vercel, separately for preview sandbox and production:
- ELSEWHERE_CHECKOUT_ENABLED=false until ready to test
- ELSEWHERE_COMMISSIONS_ENABLED=false until ready to test
- SQUARE_ENVIRONMENT=sandbox (production only after approval)
- SQUARE_ACCESS_TOKEN, SQUARE_LOCATION_ID (owner enters in Vercel)
- ELSEWHERE_CHECKOUT_SECRET = private random secret >=32 characters; generate securely without showing
- ELSEWHERE_SUPPORT_EMAIL = monitored studio address
- ELSEWHERE_SITE_ORIGIN = exact HTTPS preview URL, or canonical https://elsewherewalls.com for prod; no trailing slash
- ELSEWHERE_PRIVATE_PACK_PATH=paid/dark-fantasy-space-v1.zip
- Blob connection BLOB_READ_WRITE_TOKEN, or Vercel OIDC + BLOB_STORE_ID; server only
5. Preview sandbox QA: official test cards only; canceled/incomplete/refunded/wrong amount/forged/no session denied; exact $1.99 completed order and signed private URL; verify order tender ID contract; resume after closing payment tab (same browser); expiry and repeat; master ZIP anonymous denial; physical iPhone Safari and TikTok browser. If Square contract differs, do not enable.
6. Private commission preview test fictional request, receipt matches private JSON; duplicate/time bucket blocked, invalid/consent/honeypot/storage failure denied. Confirm no public read. No actual external message/charge.
7. Enable production only after explicit approval and sandbox + physical device validation. No real purchase without approval.

Buyer recovery: signed Secure HttpOnly SameSite=Lax cookie binds unique attempt to Square order for seven days. Every download rechecks actual completed payment, order/location/product/price/currency and refund status. Only then a five-minute private Blob GET is signed directly; no 34 MB file through Vercel. Same-browser Resume download works even if tab closed. Lost device/cookie or expiry needs manual support receipt verification through Square, no automated cross-device email. Refunds deny new links, not already issued five-minute links/files.

Commissions: Vercel Storage > private Blob store, commissions/requests/ JSON records. Owner reviews privately by receipt, responds manually with individualized quote; no auto-charge or work promise. commissions/rate/ stores HMAC anonymous IP+15-minute-bucket marker, never raw IP/email. Rate reservation must succeed before personal data is written. Delete old request records after agreed retention and old markers periodically, disclose retention and support contact before launch. This is a minimal queue, not CRM.

Costs: no subscriptions or merchant records created. Verify Pro included Blob/function usage, spend control. Standard US Square payment link rate 3.3% + $0.30 implies about $1.62 net on $1.99 before other fees/tax; confirm merchant rate.

Docs:
https://developer.squareup.com/reference/square/checkout-api/create-payment-link
https://developer.squareup.com/reference/square/payments-api/get-payment
https://vercel.com/docs/vercel-blob/vercel-signed-urls
https://vercel.com/pricing
https://squareup.com/us/en/payment-links