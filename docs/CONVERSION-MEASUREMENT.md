# Elsewhere Walls conversion measurement
Baseline: Vercel Analytics prelaunch / preceding seven days: 70 visitors, 82 page views, 83% bounce, 93% mobile and 69% iOS. 6 visitors pack_download, 3 Ko-fi, 2 request_submit. No referral detail; these counts are actions, not sales. Small sample and prelaunch traffic are directional only. Vercel defines bounce as single-page sessions, and custom events do not count as additional pages (https://vercel.com/docs/analytics#bounce-rate). A one-page storefront can report a bounce even if a visitor uses its gallery or downloads a pack. Measure paid-order conversion and meaningful actions, not artificially added page steps. A dedicated collection route may be useful later if it makes navigation genuinely easier.

Direct TikTok pack link:
https://elsewherewalls.com/?utm_source=tiktok&utm_medium=organic_social&utm_campaign=dark_fantasy_space#dark-fantasy-space

Measure in Vercel Analytics against the same time window and campaign UTM where available:
- premium_impression: when premium panel enters viewport once per mounted page view. This is not a unique buyer.
- premium_gallery: user intentionally navigated the gallery (method only).
- checkout_intent: visitor submitted enabled checkout. Not a sale.
- commission_receipt: server returned an accepted receipt. No receipt identifier, email, quote details, or amount included.
- pack_download: existing free pack action, not a verified download or sale.

Sales source of truth: Square production payment/order dashboard, deduplicate unique completed non-refunded orders for the $1.99 Dark Fantasy Space product in the same reporting period. No order IDs, buyer contact details, raw payment props, or production checkout events are sent by this code to Vercel. Compare unique visits / actual completed orders as directional overall conversion, not causal attribution. UTM link traffic and aggregate sales timestamps can suggest attribution, not prove buyer-level source. Compare mobile bounce, premium impressions, intent, completed sales, commission receipts and free pack interest after at least a meaningful sample (avoid drawing conclusions from a handful of orders). Review source/device and time range before changing page again.

Evidence: Baymard product thumbnails support finding options; reported retailer conversion +1% is not a promise. Rakuten performance-only A/B reported higher conversion, not transferable. Creator-case self-reports are not forecasts. Original artwork, real price, accurate file delivery, and reduced/watermarked previews remain intact.
