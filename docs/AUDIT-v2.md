# East Africa Discover: audit against the Improvement Masterplan v2

Audited 29 December 2026 against https://eadiscover-phi.vercel.app (branch `claude/zealous-euler-jcxcmu`).
Method: code review, a crawl of all 70 sitemap pages plus linked pages (83 URLs), anonymous-access checks against the live
database, and browser tests at 1440px and 390px with axe accessibility checks.

## 1. What already works (kept as is)

| Area | State | Evidence |
|---|---|---|
| Stack | Next.js 16, React 19, TypeScript, Tailwind 4, Supabase (EU), Vercel, Sentry, Resend-ready | `package.json`, `docs/STATUS.md` |
| Pages and links | 83 URLs crawled, every one returns 200, no broken internal links | crawl, 29 Dec |
| Placeholders | No raw `{{…}}` text shows anywhere; missing business details degrade to honest notes | crawl, `config/site.ts` `isPlaceholder()` |
| Destinations | 5 country guides and their place pages, with seasons, sourced entry/health rules and review dates | `/destinations/*` |
| Discovery | Instant search, `/experiences` filters (country, place, type, length, budget, sort), budget matching on `/plan` | `lib/match.ts`, 39 unit tests |
| Partners | Application, 8 recorded verification checks, private evidence storage, listings with routes, price tables and photos, moderation | `/partners/apply`, `/partner/*`, `/admin/*` |
| Bookings and payments | Request and instant booking, holds, overbooking guard, signed idempotent webhooks, commission engine with audit trail, refunds, statements; all in sandbox | `lib/commerce/*`, `tests/commission.test.ts`, `tests/payments.test.ts` |
| Data isolation | Anonymous visitors cannot read profiles, submissions, enquiries or bookings; evidence and moment buckets are private | anon checks, 29 Dec |
| Trust content | FAQs, Trust, terms, privacy, cookies, cancellation, partner terms, house rules, photo credits | `/legal/*`, `/trust` |
| Accessibility and speed | No axe violations on checked pages; Lighthouse 97–100 on earlier runs | `docs/STATUS.md` |

## 2. Gaps found, and what was done in this pass

| # | Priority | Gap | Status |
|---|---|---|---|
| 1 | P0 | Trip pages would offer "Reserve and pay" into the test checkout once a partner publishes, so a real traveller could "pay" in test mode | **Fixed.** Until a live payment provider is connected every trip is enquiry-only, and the booking action refuses on the server (`paymentsLive()` in `lib/payments`) |
| 2 | P0 | Internal label "Stage 3 · in progress" shown on public sample and coming-soon pages | **Fixed.** Now "Not bookable" (samples) or "Coming soon" |
| 3 | P0 | Privacy policy said "we never hold a password" (password sign-in now exists) | **Fixed** and dated 29 December 2026 |
| 4 | P0 | Journey requests had no reference, and a double click could create two | **Fixed.** References like `EAD-00042` on the confirmation, email subject, team alert and inbox; identical repeats within 10 minutes reuse the first |
| 5 | P1 | Planner lacked phone/WhatsApp, contact preference, residence, travel style, private or group | **Added**, phone required only when WhatsApp or a call is chosen, never shared with partners; privacy policy updated |
| 6 | P1 | No removable filter chips on `/experiences` | **Added** |
| 7 | P1 | Enquiries could only be "handled", with no statuses, owner or notes | **Built**: 7 statuses, assign to me, private internal notes. Needs migration `20261229000100_enquiry_workflow.sql` (tested on local Postgres: idempotent, rejects bad statuses, notes unreadable to visitors) |
| 8 | P0 | Legal entity, address, contact email, WhatsApp, governing law | **Needs you** (business and legal input) |
| 9 | P0 | Branded emails are built but switched off: no verified sending domain | **Needs you**: domain, then `RESEND_API_KEY`, `EMAIL_FROM`, `TEAM_EMAIL` in Vercel |
| 10 | P0 | Contact-guard migration `20261228000100_messages_contact_guard.sql` not yet run, so partner phone and website columns would be readable once partners are verified | **Needs you**: run it in the Supabase SQL editor |
| 11 | P1 | Masterplan IA asks for Accommodation, Transport and Local guides as marketplace pillars; the listing model has 4 product types (safari, stay, day, celebration) and no transport | Planned (phase 2) |
| 12 | P1 | Category-specific listing fields (accessibility, languages, age limits, meeting point, safety) | Planned (phase 2) |
| 13 | P2 | Reviews from eligible travellers, with moderation | Planned; no review data or schema shown until then |
| 14 | P2 | Finance reports: downloadable CSV, date and category filters, payment fees | Planned |
| 15 | P2 | Least-privilege staff roles (verification reviewer, finance, content, support) | Planned; today there is one staff role |
| 16 | P3 | Analytics events (search, filter, enquiry start and finish) | Planned; Vercel Web Analytics must also be switched on for the new project |

## 3. Risks

- Payments: no provider chosen yet. The comparison is in `docs/payments-comparison.md`; eligibility must be confirmed for the company's country before building.
- Supply: `/experiences` is empty until real partners are verified. Every page already says so honestly.
- Two database changes are waiting to be run (items 7 and 10). Until then the inbox falls back to "Mark handled" and shows a notice.
- Backups: Supabase free plan has no daily backups. Pro (about US$25/month) adds them.

## 4. Phased plan

**Phase 1 (this pass, done):** items 1–7.

**Phase 2: marketplace foundation (no business input needed):**
1. Listing categories for accommodation, transport and guides, with category-specific fields.
2. Staff roles with least privilege, enforced in the database.
3. Notifications for enquiry status changes and partner decisions (switch on with email).
4. Finance CSV exports and filters.

**Phase 3: after your decisions:** payment provider integration and live test, reviews, launch checklist sign-off (`docs/LAUNCH-CHECKLIST.md`).

## 4a. Progress (29 Dec 2026)
- Phase 1 (P0 and quick P1): done.
- Phase 2: done. Transport and guide listings, listing details, staff roles, status and partner emails, finance report with CSV.
- Phase 3: done, except live payments. Reviews from completed bookings with moderation and partner replies, request status in accounts, analytics events.
- All database changes are applied. A security regression in two guards was found and fixed the same day.
- Not possible without you: live payments (choose a provider), email sending (domain), business details, reply-time promise.

## 5. Decisions needed from you

1. Legal entity, registered address, contact email, WhatsApp, support hours.
2. Domain (eastafricadiscover.com) and email sending.
3. Payment provider and merchant account.
4. A realistic reply time for trip requests. The site promises none until you set one.
5. Run the two database changes in Supabase.
