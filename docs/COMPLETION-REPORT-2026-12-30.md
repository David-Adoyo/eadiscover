# East Africa Discover — post-audit completion report (30 Dec 2026)

Live site: https://eadiscover-phi.vercel.app · Branch: `claude/zealous-euler-jcxcmu`

## Launch readiness verdict

**Ready to take enquiries, partner applications and verification now. Not ready for real-money bookings.**
Real-money booking is blocked in code until a live payment provider is configured *and* the operating company's registered details are published (`lib/payments/flag.ts`). That is deliberate, per the directive.

## Stage 1 — Launch blockers and compliance

| Found | Changed | Tested |
|---|---|---|
| /partners said "Travellers book and pay on the platform"; /about said "You book on the site" (present tense, contradicting test-mode payments) | Reworded to "once online payment opens… until then, enquire" | Text scan of 17 key pages |
| Status lists duplicated by hand on About and Trust | One source, `lib/status.ts` (Working now / In test mode / Coming next), used by both | Pages render from it |
| Company details hidden; Terms said "will be shown here" | `config/site.ts` now holds legal name, number, registered office, country, governing law, tax no., tourism licence, DPA registration. `CompanyDetails` shows them on Contact, About and the footer; Terms, Privacy and Partner terms fill their clauses from config. Payments refuse to open until the five required fields are set | Placeholders never rendered (crawl) |
| Terms: "There is no password" (passwords exist). No reviews section | Accounts section corrected; Reviews section added | — |
| Privacy: said partners get travellers' "contact details" (they don't since the contact guard); omitted messages, reviews, analytics events, rate limiting | All corrected to match the code | — |
| Partner terms in "draft", missing settlement, tax, disputes/chargebacks, liability/insurance, content licence, changes/governing law | All added; versioned `2026-12-30`; apply form links and records the version. Business numbers (payout timing, reporting window, rate) point to the individual agreement rather than being invented | — |
| Partner documents accepted on the browser's claimed type | File signature check (`lib/sniff.ts`) refuses disguised files | 2 unit tests |

## Stage 2 — Marketplace

- **Verified operator profiles** `/experts/[slug]`: business, base, bio (contacts redacted), verification date, which checks passed (never the documents), review summary (average only from 3), their live trips, "Plan a trip with…". JSON-LD `TravelAgency`. Slug assigned on verification.
- **Stays** `/stays`: lodges, camps, villas, guesthouses by country, honest empty state; menu links here.
- **Plan with a partner**: `/plan?partner=slug` pre-fills and tells the team which verified partner was requested.
- Trip pages link to the operator profile; operators and Stays are in instant search and the sitemap.
- Already in place and re-checked: destination guides, experience discovery, search and filters (country, place, type, length, budget, private/group, sort), trip pages, enquiry management with references and statuses, partner applications and 8-check verification, traveller and partner dashboards, admin with staff roles.

## Stage 3 — Commercial infrastructure

- **Booking confirmation email**: reference, trip, operator, date, travellers, total, the partner's cancellation policy, link to the booking (marked [Test] in sandbox).
- **Partner settlements**: tested payable maths (paid − refunds − net commission − processing fee); `/admin/settlements` per month records payouts (always "test" until payments are live), mark paid or hold, audit-logged; partners see payouts in Earnings and are notified when paid.
- **Cancellation requests** for confirmed bookings: reaches the team and the partner with the reference; staff apply the partner's policy and refund from Admin → Bookings.
- Already in place: multi-currency display with approximate conversion, sandbox checkout with holds, commission engine (rate locked per booking, pass-through excluded, proportional reversal), refunds, finance report with CSV, verified reviews with moderation.

## Stage 4 — SEO, internationalisation and growth

- 84 URLs crawled: 0 broken internal links, 0 visible placeholders. Every key page: title, description, canonical, OG image, one H1; structured data on guides, places, journeys, FAQs, operator profiles.
- Sitemap now includes Stays and operator profiles.
- Internationalisation: prices convert into USD, GBP, EUR, KES, TZS, UGX and RWF; text is UK English only. No machine translations were added; translated pages need a human translator (outstanding).

## Testing summary

| Check | Result |
|---|---|
| Unit tests | 56/56 pass (matching, finance, settlement, staff, listing details, file signatures, commission, contact guard…) |
| Accessibility (axe) | 0 issues on 25 pages × desktop and phone, plus signed-in admin, account and partner pages |
| Layout | No horizontal overflow on any checked page |
| JavaScript errors | None on any checked page |
| Lighthouse (phone) | Home 99, Kenya 99, Serengeti 99, Experiences 100, Stays 100, Plan 100, Experts 99; Accessibility, Best practices, SEO 100 |
| Core Web Vitals (lab) | LCP 0.6–2.0 s warm; CLS 0 (fixed a 0.108 shift on guide heroes by preloading the title serif); TBT 70–150 ms |
| Security headers | CSP, HSTS (preload), nosniff, frame DENY, referrer policy, permissions policy |
| Database security | RLS on every table; advisor: only leaked-password protection (needs Supabase Pro). Guard regression found and fixed 29 Dec; rolled-back attack test passed |
| Storage | 3 buckets with size and type limits, no public write policies, all uploads server-side; partner documents now signature-checked |
| Performance advisor | 21 unindexed foreign keys indexed (`20261230000100_fk_indexes.sql`) |

## Outstanding — needs the owner

1. **Company details** in `config/site.ts`: legal name, company number, registered office, country, governing law (required before payments); tax number, tourism licence, DPA registration, contact email, WhatsApp (recommended).
2. **Payment provider** choice and merchant account (`docs/payments-comparison.md`); then I connect it and run one small real payment and refund.
3. **Lawyer's review** of Terms, Privacy, Cancellation and Partner terms, plus each partner's agreement (rate, payout timing, off-platform reporting window).
4. **Email domain** verified in Resend + `RESEND_API_KEY`, `EMAIL_FROM`, `TEAM_EMAIL` on Vercel.
5. **Domain** eastafricadiscover.com connected; Supabase redirect URLs.
6. **Supabase Pro** (leaked-password protection, backups) and **Vercel Pro** (custom analytics events).
7. **Real partners** verified and trips published; no reviews, ratings or operators are fabricated, so marketplace pages stay honestly empty until then.
8. Human translation if non-English markets are a priority.

## Known limitations

- End-to-end real-money flow is untestable until a provider is chosen; the sandbox flow passed earlier full tests.
- Sending real messages and reviews end to end needs real partners and completed bookings.
- Homepage headline "booked with confidence" was kept at your request; the page states that online booking is coming.
