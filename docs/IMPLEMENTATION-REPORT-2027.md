# East Africa Discover — 2027 master implementation plan: status report (31 Dec 2026)

Live: https://eadiscover-phi.vercel.app · Branch `claude/zealous-euler-jcxcmu` · Earlier audit: `docs/COMPLETION-REPORT-2026-12-30.md`

Status key: **Done+tested** · **Done, not fully tested** (works in code and unit tests, but needs real partners or data for an end-to-end run) · **Partial** · **Not built** · **Blocked** (external dependency).

## 1. Architecture (unchanged, documented)
Next.js 16 App Router + React 19 + Tailwind 4 on Vercel (aislearena team) · Supabase Postgres with row-level security, Auth (email link + password), Storage (3 buckets, server-side uploads only) · Resend for email (switched off until a domain is verified) · Exchange Rate API for display conversions · Vercel Analytics · Sentry. No migration of technology was needed.

## 2. What this round added
| Plan section | Change | Status |
|---|---|---|
| 4.2 Search | Filters on real inventory for travel month and group size (only trips the partner prices for them), kind of stay; sorts: recommended, price, duration, rating (from 3 reviews), recently added. Commission never affects order. | Done+tested (unit tests; page checked); ranking with real trips not yet seen |
| 4.3 Categories | 6 new categories with original copy and relevant destinations: gorillas & primates, birdwatching, photography, family, two-country journeys, luxury (15 in total) | Done+tested |
| 4.4 Trip pages | Save this trip (saved list), request a personalised itinerary (planner pre-filled with partner and country), compare similar trips (same country and type, real inventory); new facts: physical difficulty, accommodation, transport, meals | Done, not fully tested (no published trips yet) |
| 5.3 Verification | New statuses "Verification in progress" and "Expired"; document expiry tracked: reminder 30 days ahead (once per renewal), verified partner auto-set to Expired (trips hidden) when a passed document expires; renew-and-resubmit flow; admin panel of expiring documents | Done, not fully tested. **Needs migration `20261231000100_partner_lifecycle.sql`**; until run, statuses and reminders are skipped safely |
| 7.1 Double bookings | Seat release made compare-and-swap with retries (reservations already were) | Done+tested (type-check; logic mirrors the reservation path) |
| 8 Admin analytics | `/admin/analytics`: trip requests, conversion, bookings, gross booking value and commission per currency, cancellations, destination demand, partner performance, request sources; test bookings excluded by default | Done+tested (signed in, real data, desktop and phone) |
| 10 Responsible tourism | Partner standard: wildlife welfare, local employment and community, environment and waste, cultural respect, certifications held. Shown on listings as the partner's own statement, never as a certification | Done, not fully tested (needs a real listing) |
| 11 Security | **Fix:** listing "Good to know" text was not passed through the contact filter; now every detail field is | Done+tested |

## 3. Feature status register (whole plan)
| Area | Status | Notes |
|---|---|---|
| Legal identity (3.1) | **Blocked** | Company details needed; payments refuse to open until five fields are set |
| Legal documents (3.2) | Partial | Terms, Privacy, Cookies, Cancellation, Partner terms, House rules, Responsible travel written and matched to the code; complaints and commission policy are sections within them. **Blocked** on a lawyer's review |
| Commercial transparency (3.3) | Done+tested | One status list; no contradictory pages (crawl and text scan) |
| Destination discovery (4.1) | Done+tested | 5 country guides (Zanzibar separate), 27 place guides with seasons, entry rules, transport and suggested routes; trips and partners appear automatically |
| Search and filters (4.2) | Done+tested | See above |
| Categories (4.3) | Done+tested | 15 |
| Trip pages (4.4) | Done, not fully tested | Needs real trips |
| Partner categories and registration (5.1–5.2) | Done+tested | Earlier full partner run passed |
| Verification workflow (5.3) | Done, not fully tested | Needs the new migration |
| Partner dashboard (5.4) | Done+tested | Profile, listings, photos, prices, availability, bookings, messages, earnings, payouts, reviews, verification |
| Customer accounts (6.1–6.2) | Done+tested | Email link, password, reset; saved places and trips, requests, bookings, reviews. Social login not built (optional) |
| Journey planning (6.3) | Done+tested | Stored, referenced, assigned, budget-matched, confirmation email when email is on |
| Booking engine (7.1) | Done+tested in sandbox | Instant and on-request, holds, expiry, acceptance, cancellations |
| Payments (7.2) | **Blocked** | Provider choice and merchant account |
| Currencies (7.3) | Done+tested | Display vs settlement currency; originals stored; disclosure shown |
| Commission (7.4) | Done+tested | Configurable rules in admin; tested engine |
| Payouts (7.5) | Done, not fully tested | Statements, records, mark paid or hold; real transfers wait for payments |
| Admin (8) | Done+tested | Partners, users, listings, bookings, refunds, commission, settlements, finance, analytics, inbox, reviews, moments, audit log; staff roles |
| Technical SEO (9.1) | Done+tested | Metadata, canonicals, sitemap, robots, OG, breadcrumbs and structured data; private areas not indexed |
| Content strategy (9.2) | Partial | Guides and category pages written; no blog articles mass-produced, by design |
| International experience (9.3) | Done+tested | UK English, currency formatting, seven currencies; translations not done |
| Responsible tourism (10) | Done, not fully tested | |
| Security (11) | Done+tested | RLS on every table; guard regression fixed 29 Dec; rate limits; file signatures; audit log. Leaked-password protection needs Supabase Pro; backups need Pro |
| QA (12) | Done+tested | 62 unit tests; axe 0 issues; Lighthouse 99–100 phone; no broken links |

## 4. Tests this round
- Unit tests: 62/62 pass (new: search filters and sorting, analytics).
- Accessibility and overflow: 0 issues on 10 public pages and 4 signed-in admin pages, desktop and phone; no JavaScript errors.
- Admin analytics checked against the live database.

## 5. Unresolved launch blockers
1. Company legal details (owner).
2. Lawyer's review of all legal documents (owner).
3. Payment provider and merchant account (owner), then a controlled real payment and refund test.
4. Email domain verified in Resend + Vercel settings (owner).
5. Genuine verified partners and trips (owner); trip-page features, similar trips and responsible-travel statements can then be tested end to end.
6. Database migration `20261231000100_partner_lifecycle.sql` (needs a Supabase access token for the East Africa Discover project: the saved token now reaches a different project).
7. Supabase Pro (backups, leaked-password protection).

**Launch readiness:** ready for enquiries, partner applications and verification; **not** commercially ready under section 15 until items 1–5 are done.
