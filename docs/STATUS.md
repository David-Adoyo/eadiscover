# Status — all six stages built; launch needs the owner

## Journeys, Celebrations and branded emails (v0.14.0, 11 Dec 2026)

- `/journeys` (six routes) and `/celebrations` are built; no menu or footer link leads to an "opening soon" page any more. Accessibility checks clean on all 11 new URLs.
- Every email the site sends uses one branded layout with the logo. Sign-in, confirmation, reset and password-changed emails are sent by the site through Resend once `RESEND_API_KEY`, `EMAIL_FROM` and `TEAM_EMAIL` are set in Vercel (needs a domain verified in Resend). Tested end to end locally with Resend's test inbox: both emails delivered, the sign-in link signed in, the reset link opened the new-password page, and a used link was refused. Until then sign-in falls back to Supabase's plain email. Preview: `docs/screenshots/branded-emails-v0.14.0.jpg`.

## Footer pages complete (v0.12.0, 11 Dec 2026)

Every footer link now opens a finished page: six policies under `/legal/`, About, Contact, Responsible travel, Local experts, Stories and eight experience category pages. Before launch the policies need a lawyer's review and the owner's registered company name, address and governing law.

## Cinematic redesign (v0.11.0, 10 Dec 2026)

- The owner chose direction B (Cinematic) from `/preview`. It now runs site-wide: dark ink theme, expanded-capital titles, letterboxed heroes, four stacked chapters on the homepage. See CHANGELOG 0.11.0.
- `/preview` stays up (noindex) as a record of the three directions; it can be deleted once the owner is happy.
- Known: homepage JavaScript 177KB against a 170KB budget; the signed-in partner, admin and account screens follow the theme through the same inverted colours but were not screenshot-reviewed signed in.

## Guides, search, transitions, FAQ and Trust (v0.9.0, 10 Dec 2026)

- Done: cinematic heroes on all country and destination pages; instant forgiving search; view-transition page changes; honest `/faqs` and `/trust`.
- Checks: axe 0 issues on 11 pages at 1440 and 390; no horizontal overflow. Lighthouse phone 95–100 (Serengeti 99 on repeat, 95 on first image load), desktop 100; accessibility, best practices and SEO 100 everywhere. Tests 29/29.
- JavaScript: 167–172KB compressed (homepage 172KB, 2KB over the 170KB budget; search is not loaded until used).
- Owner to confirm before launch: the FAQ promises to delete a traveller's data on request, which is a legal duty in all five markets but needs a real process and contact.
- Still blocked on the owner: Stories, Local experts and About need real content; 22 business-detail placeholders; own photos and film; real partners; domain; sign-in email service; payment provider.

## Sharper photographs (v0.7.4, 10 Dec 2026)
- All licensed photos rebuilt from originals (3200px source, 2560px masters, light sharpen, display quality 80). New photos for Uganda (Bwindi gorilla, Murchison rainbow), Rwanda (hills aerial, gorilla, Lake Kivu, Kigali) and Kenya (Diani beach, Lewa rhino).
- Default environment now allows images.unsplash.com, unsplash.com, upload.wikimedia.org, commons.wikimedia.org and open.er-api.com (added at the owner's request).
- Owner photos are 2000px; larger originals from the owner would improve the golden-hour hero, Zanzibar, wildlife and mountains images.

## Logo and favicon (v0.7.3, 10 Dec 2026)
- Owner-supplied logo traced to vector, grid removed, recoloured to the palette; installed in header, mobile menu, footer and the homepage "Begin" panel. Favicon and app icons redrawn from the emblem (simplified for small sizes).
- Owner to confirm they hold the rights to the logo artwork (logged in `docs/asset-register.csv` as owner-supplied).

## Partner trips (v0.7.0, 10 Dec 2026)
Safari companies add trips with a day-by-day route through our destinations and a price table by season and group size. Trips appear on `/experiences` and on the page of every destination they visit, and bookings are priced from the matching row. See the changelog for details.
- Partners can upload up to 12 photos per trip (v0.7.1); location data is removed and changes go to review.
- **Not yet:** multi-currency budget filtering (prices show in the partner's currency).

## Stages 4–6 (v0.6.0, 10 Dec 2026)

**Stage 4 — accounts and partners**
- Email sign-in links (Supabase Auth), traveller account (`/account`): profile, saved places synced across devices, bookings, trip requests, help cases.
- Partner programme: `/partners` landing, `/partners/apply`, and a partner portal (`/partner`) with verification evidence uploads (private storage), listings (sent for review before they go live), availability, bookings and earnings with a CSV statement.
- Admin (`/admin`): partner verification checks, listing review, bookings, enquiry inbox, Moments moderation, commission rules and settings, users and roles, audit log. Staff-only, every action audited.
- Moments (`/moments`): only travellers with a completed booking or a staff invitation can share. Photos are re-encoded with location data removed, kept private until approved, and only approved Moments show. The page is honestly empty today.

**Stage 5 — bookings and payments**
- Instant bookings hold seats for 30 minutes; request bookings hold for 48 hours until the partner decides.
- The commission engine (`lib/commerce/commission.ts`) follows Section 10.1: launch/target rates, founding-partner rate for 12 months, overrides, pass-through items excluded, rate locked at booking, full and partial refunds reverse commission proportionally. 9 unit tests.
- **Payments are test mode only.** A sandbox provider with signed webhooks stands in until a real provider is chosen; every screen says "Test mode — no money moves". The comparison is in `docs/payments-comparison.md`.
- Bookings only work for verified partners' published listings. Sample listings cannot be booked.

**Stage 6 — launch readiness**
- Security headers (CSP, HSTS, frame blocking), private/no-index on account, partner, admin and payment pages, rate limits on sign-in and forms, database guard triggers so users can't change their own role, verification or commission.
- Row-level security on every table; Supabase's security advisor reports no issues.
- End-to-end test of the whole flow (apply → verify → publish → book → pay → refund → statement → Moment) passed 26 of 26 checks, including attempts to self-verify, self-promote and write bookings directly.
- axe: 0 issues on every public, traveller, partner and admin page at desktop and phone widths.
- Lighthouse (local production build): desktop 99–100 everywhere; phone 92–97 on guides, partners and listings, 87–94 on the homepage (varies between runs; largest image 2.5–4.0 s on a throttled phone). Accessibility, best practices and SEO 100.
- JavaScript 168–174 KB, at or slightly over the 170 KB budget; most of it is the Next.js/React framework.
- What the owner must do before launch is in `docs/LAUNCH-CHECKLIST.md`.

## Stage 3 progress (v0.5.0, 10 Dec 2026)

**Done:** all five country guides; 26 destination pages; `/destinations`; `/seasons`; `/plan` (saves to Supabase); saved destinations; Supabase schema with RLS and keys on Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).

**Supabase advisors:** security advisor clean. Performance advisor: 30 "multiple permissive policies" warnings accepted to keep policies readable; "unused index" notes are expected while the database is empty.

**Still "opening soon" (need partners, owner input or later stages):** experiences and categories (no verified partners yet), journeys, stories (drafts in review), local experts, celebrations, partners, trust, responsible travel, about, contact, FAQs, moments, account, legal pages.

**Needs an editorial check before launch:** the destination text in `lib/guides/places.ts` and the guide content were written from official and operator sources plus general knowledge, and should be read by someone who knows each place. Season sources for Tanzania, Zanzibar, Uganda and Rwanda are tour operators, not official agencies. Gorilla permit prices come from an operator page citing UWA and RDB; confirm against UWA and RDB directly. Entry, insurance and health rules change often.

**Next (Stage 4):** sign-in with Supabase Auth, traveller accounts with saves across devices, partner sign-up and verification, an admin view of enquiries, and the Moments flow.

## Colour and hero update (v0.4.2, 10 Dec 2026)

- Page background lightened to warm ivory (#FDFCF9); sand kept for cards and bands.
- Homepage hero now opens on the Zanzibar dhow at sunset at every hour. The four time-of-day photos remain in the image set but are no longer used on the hero.
- axe 0 issues; Lighthouse homepage mobile 99, desktop 100.

## Stage 3, step 1: Kenya country guide (v0.4.0, 10 Dec 2026)
`/destinations/kenya` is built to full quality and paused for the owner's approval before the Maasai Mara page and the other countries follow the same pattern. Screenshots: `docs/screenshots/stage-3/`.

| Check | Result |
|---|---|
| Lighthouse mobile (3 runs) | Performance 88 (cold run), 97, 98 · A11y 100 · Best practices 100 · SEO 100 |
| Lighthouse desktop | 100 / 100 / 100 / 100 |
| LCP / CLS | mobile 1.6 s / 0 · desktop 0.4 s / 0.002 |
| JavaScript transferred | 160 KB mobile, 168 KB desktop (budget 170 KB) |
| axe | 0 violations on 11 pages × 2 widths, plus the Talk drawer |

**Needs an editorial check before launch:** every practical rule (eTA, the new mandatory Kenyan travel health insurance, yellow fever, FCDO areas to avoid, the October 2026 Ebola note) was taken from official pages on 10 Dec 2026 and will go out of date; re-check before launch and whenever FCDO updates. The place descriptions are original copy and should be read by a Kenya expert.

**Known limits:** the map pins highlight on hover or focus of a card, which only helps on wide screens (the map sits above the list on phones). Place pages under Kenya are still "guide coming" pages.

**Next (after approval):** the Maasai Mara destination page, then Tanzania, Zanzibar, Uganda and Rwanda as country guides.

---

## Redesign (v0.3.0, 10 Dec 2026)
The homepage is now four full-screen pages (Discover · Landscapes · Journeys · Begin) following pebblelife.com's layout and interaction patterns, with our own copy, photos and brand. Details in `docs/CHANGELOG.md`; screenshots at 390/768/1024/1440/1920 in `docs/screenshots/v2-pebble/`.

**Measured (production build, local):**
| Check | Result |
|---|---|
| Lighthouse mobile (3 runs) | Performance 88 (cold run), 100, 99 · A11y 100 · Best practices 100 · SEO 100 |
| Lighthouse desktop | 100 / 100 / 100 / 100 |
| LCP / CLS | mobile 1.5 s / 0.001 · desktop 0.4 s / 0.003 |
| JavaScript transferred (home) | 163 KB (budget 170 KB) |
| axe | 0 violations on 10 pages × 2 widths, plus the Talk drawer |
| Console errors | none |

**Self-review fixes this round:** pages 2–3 overflowed one screen at 1440×900 (tightened); the reveal showed the blur placeholder before the photo arrived (now waits up to 700 ms for the image); the closing headline sat on the busy tree (re-cropped, softer scrim); mobile header clipped the menu button (smaller logo, saved icon from 640px); two contrast failures (header eyebrow, dimmed carousel slides).

**Known limits:** at 1024×768 the journey card's button sits near the bottom edge; scroll-driven frame opening needs a browser with `animation-timeline` (others show the inset frame, which is fine).

---

_Original Stage 0–2 report below; design details in it are superseded by the redesign above._


_Last updated: 10 Dec 2026_

## Stage 0 — Audit
- The repository was empty (no commits, code, database or integrations), so nothing existing needed preserving. Built fresh on the brief's preferred stack.
- Scope: Kenya, Tanzania, Uganda and Rwanda, with Zanzibar modelled as a featured region of Tanzania (`kind: 'featured-region', parent: 'tanzania'`) and always labelled "Zanzibar, Tanzania". Burundi does not appear anywhere.
- Benchmark craft notes: `docs/benchmark-notes.md`.
- Risks:
  - The network policy blocks the image CDNs. Photos were captured from Unsplash photo pages through Firecrawl and cropped locally.
  - Supabase is not yet connected, so forms write to `./data/*.ndjson`.
  - Four owner-supplied photos have unconfirmed licences.

## Stage 1 — Brand and design foundation
- **Logo:** three original directions. A · Horizon is recommended and in use; B · Waypoint and C · Meridian are alternatives. Rationale is on `/styleguide`. No continent shapes or animal marks.
- **Tokens:** defined in `app/globals.css` and shown on `/styleguide`, where contrast is computed live.
- **Measured contrast (WCAG 2.x):**

| Pair | Ratio |
|---|---|
| charcoal-900 on ivory-50 | 14.07:1 |
| forest-900 on ivory-50 | 13.59:1 |
| stone-600 on ivory-50 | 5.81:1 |
| ochre-700 on ivory-50 | 5.48:1 |
| ochre-700 on sand-100 | 5.08:1 |
| stone-600 on sand-100 | 5.39:1 |
| ivory-50 on forest-900 | 13.59:1 |
| ochre-500 on forest-900 | 4.90:1 |
| forest-950 on ochre-500 (ochre buttons) | 5.79:1 |
| error on ivory-50 | 6.13:1 |
| ochre-500 on ivory-50 | **2.77:1 — decorative only, never used for text** |

- **Motion:** the tokens from Section 5.2 are in CSS. Sheet springs use stiffness 170 and damping 26. Under `prefers-reduced-motion`, all motion collapses to near-instant.
- **Fonts:** Cormorant Garamond (300/400/500 plus italics) and Inter variable. Both are self-hosted under the SIL OFL, with the licences in `app/fonts/`. The display face is set in one variable (`--font-display`), so `{{PREMIUM_FONT_LICENCE}}` can be swapped in one place.

## Stage 2 — Flagship homepage
All 15 sections of Section 8 are built. Moments (9b) is deliberately hidden: no approved traveller moments exist yet.

**Every link goes somewhere real.**
- **Real pages:** `/search` (typeahead → results), `/saved` (local saves), `/credits`, `/styleguide`.
- **Opening-soon pages:** 65 pages built from `lib/stubs.ts`, each with a working form. All are `noindex`.

**Honesty measures.**
- **Listings:** all are labelled "Sample listing" (`isDemo: true`), show no price ("Price set by partner") and show "Pending verification".
- **Expert profiles:** shown as a labelled preview with no invented people.
- **Stories:** labelled "Draft".
- **Statistics, reviews and partners:** none appear.
- **Seasons:** every pick cites its source.

## Quality gates

### Performance and accessibility
Measured against the production build on localhost with Lighthouse 12 (default mobile throttling):

| Metric | Mobile | Desktop | Budget |
|---|---|---|---|
| Performance | 97 (runs: 95, 96, 97) | 100 | ≥ 90 |
| Accessibility | 100 | 100 | 100 |
| Best practices | 100 | 100 | ≥ 95 |
| SEO | 100 | 100 | 100 |
| LCP | 1.1 s | 0.3 s | ≤ 2.0 s |
| CLS | 0 | 0 | ≤ 0.05 |
| TBT | 210 ms | 0 ms | — |
| JS transferred | 176 KB (≈164 KB gzipped module JS) | same | ≤ 170 KB |
| Hero image on mobile | AVIF at 390–828 px, < 60 KB | — | ≤ 200 KB |

- **JS budget:** about 117 KB of the JavaScript is the Next.js and React runtime. The sheet and Motion code (~50 KB) loads only when a sheet is first opened.
- **Caveat:** these are lab numbers. Field (CrUX) data will exist only after deployment.
- **axe-core** (WCAG 2.2 AA plus best practice): 0 violations on 11 page and viewport combinations: home at 390 and 1440, country hub, category, sample listing, search, saved, style guide, partners, credits and 404.

### Self-critique — round 1 (fixed)
1. Dawn hero headline sat on top of the balloon. Fixed with per-state text alignment (dawn aligns right).
2. Mobile secondary CTA ignored its `hidden` class and pushed the search bar down. Fixed.
3. Seasons grid left an empty fourth cell in months with three picks. Columns now follow the number of picks.
4. Celebrations image showed mostly sky. Recropped to the breakfast table.
5. Expert preview cards read as empty grey templates. They now use regional imagery, a Preview badge and a consent note.
6. Journey map: "Maasai Mara" collided with the Nairobi label, and the Kigali → Bwindi curve looped. Labels and curves redrawn.
7. Stories side column had a large dead gap. Items now pack to the top, with rules between them.
8. Partner section background was nearly invisible. Image raised to 80% opacity with a directional scrim.
9. Footer wordmark was clipped at the right edge. It now fits the width at any size.
10. Search sheet opened beneath the header, trapped by the hero's stacking context. Now rendered in a portal.
11. Map labels were unreadable on mobile. Responsive SVG type added.
12. Expert previews stacked into a very long column on mobile. Now a snap carousel.

### Self-critique — round 2 (fixed)
1. Header wrapped at 1024 px. The full desktop nav now starts at 1280 px, with the menu sheet below that.
2. Mobile JS was over budget because Motion loaded eagerly. Sheets now load on first intent (hover or tap).
3. The image manifest, with 30 blur placeholders, was shipped in client JS. Menu thumbnails are now passed from the server.
4. Blur placeholders were 20 px, which bloated the HTML. Reduced to 10 px.
5. Footer ghost wordmark failed axe contrast. Now drawn with CSS generated content.
6. Style-guide swatch labels failed contrast. Labels now pick the higher-contrast colour, and the ochre-on-ivory row is a swatch rather than text.
7. Expert carousel was not keyboard-focusable. Fixed.
8. Previewing hero states showed the wrong sentence. The forced state now drives its own line.

**Deliverables:**
- Screenshots: `docs/screenshots/stage-2/` (390, 768, 1024, 1440 and 1920 px; fold and full page).
- Mobile interaction recording: `docs/screenshots/stage-2/mobile-interactions.webm` (search sheet with typeahead, scroll, save, menu sheet).

## Photography
30 images in `/public/images` (39 files including portrait crops, 8.9 MB of masters). Formats are served by `next/image`. The full register is `docs/asset-register.csv`.

**Unsplash (26 images):** used under the Unsplash License and credited on `/credits`.

**Owner-supplied (4 images), licence to be confirmed by the owner:**

| File | Used for |
|---|---|
| `hero/golden/elephants-golden-grass-silhouettes` | Golden-hour hero |
| `destinations/zanzibar/zanzibar-reef-jetty-aerial` | Zanzibar card |
| `experiences/wildlife/elephant-herd-dust-track` | Wildlife tile |
| `experiences/mountains/kilimanjaro-summit-above-cloud` | Mountains tile |

**Location notes:**
- Where a source gave no location (silverback, elephants at sunset, misty hills), the alt text claims none.
- The Zanzibar aerial appears to show a specific resort, so confirm before launch that there is no implied partnership.
- "Above the crater rim" uses an image found while searching for Ngorongoro. Verify the location before publishing the story.

## Unresolved owner placeholders
- **Site and company:** `{{DOMAIN}}`, `{{COMPANY_LEGAL_NAME}}`, `{{CONTACT_EMAIL}}`, `{{WHATSAPP_NUMBER}}`, `{{SUPPORT_HOURS}}`, `{{SOCIAL_HANDLES}}`.
- **Integrations:** `{{NEWSLETTER_PROVIDER}}`, `{{MAPS_PROVIDER_KEY}}`, `{{PAYMENT_PROVIDERS}}`.
- **Partners:** `{{PARTNER_RESPONSE_SLA}}`, `{{PARTNER_TERMS_URL}}`, `{{FOUNDING_PARTNER_COUNT}}`.
- **Brand:** `{{RESPONSIBLE_TRAVEL_COMMITMENTS}}`, `{{PREMIUM_FONT_LICENCE}}`.
- **Moments:** `{{MOMENTS_MAX_PHOTOS}}`, `{{MOMENTS_MIN_TO_DISPLAY}}`, `{{MOMENTS_EMAIL_DELAY}}`, `{{MOMENTS_REMOVAL_SLA}}`, `{{MOMENTS_TERMS_URL}}`.
- **Not yet referenced in code:** `{{FOUNDING_RATE_NOTICE_DAYS}}`, `{{PROCESSING_FEE_POLICY}}`, `{{OFFPLATFORM_REPORTING_DAYS}}`, `{{COMMISSION_TAX_RULES}}`, `{{DATE}}` (Stages 4–5).

How the UI handles them meanwhile:
- Contact details and social links stay hidden and "Contact us" links to `/contact`.
- The © line shows the brand name.
- The responsible-travel section says commitments are coming.

## Known limitations
- **Forms:** all forms save to Supabase. No newsletter is sent until `{{NEWSLETTER_PROVIDER}}` is chosen.
- **Seasons sources:** these are reputable operator and guide pages, not official park authorities. They need an editorial review before launch.
- **Deployment:** private on Vercel (Vercel Authentication on).
- **View Transitions** (card → hero morph) are deferred to Stage 3, when detail pages exist.
- **Journey map:** labels touch the route line in places at 1440 px. Minor, and it will be refined with the Stage 3 composer map.
- **Payments:** test mode only until a provider is chosen and contracted.
- **Still "opening soon":** experiences, journeys, stories, local experts, about, trust and FAQ pages. They need real partners, stories or owner details.

## Proposed Stage 3 plan
1. Prove the **Kenya** country hub and the **Maasai Mara** destination page to full quality: editorial long-form, seasons, sample listings, a map in the brand style, and moments strips (hidden until real). Get approval, then roll out to Tanzania, Zanzibar, Uganda and Rwanda.
2. Experience category and detail pages: three booking modes shown as enquiry-only, a sticky mobile action bar, View Transitions from card to hero.
3. A full `/seasons` page, with sources reviewed by an editor.
4. Stories: an article template, and three pieces taken from draft to published (written with, or reviewed by, local experts).
5. Search filters in a bottom sheet, and maps (needs `{{MAPS_PROVIDER_KEY}}`).
6. Journey Composer entry: a route builder that sends a tailor-made enquiry.
7. Supabase schema for markets, destinations, experiences, partners, enquiries and newsletter consent, with RLS. Move form storage there.


## Editorial redesign (v0.8.0)

Display type is now Instrument Serif; the homepage hero is full-screen with the header floating over it; the landscapes, journeys and closing sections each have their own layout; photo cards carry their titles on the photograph; /experiences filters auto-apply on desktop and open in a bottom sheet on phones. See CHANGELOG 0.8.0.

Still needs the owner:
- **Hero film and exclusive photography.** The biggest remaining lever. Commission or license a 10–15s hero loop and about 30 stills; the hero can take a video with the current photo as its poster.
- **Real partners on /experiences.** The page is honest but empty until 3–5 verified partners list trips.
