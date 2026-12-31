# Changelog
## v0.18.0 — 31 Dec 2026: 2027 master plan gaps
See `docs/IMPLEMENTATION-REPORT-2027.md`. Real-inventory search filters and sorts; 6 new categories; save, personalised itinerary and similar trips on trip pages; difficulty, accommodation, transport and meals; partner statuses Verifying and Expired with document-expiry reminders; responsible-travel standard; admin analytics; race-safe seat release; contact filter now covers listing detail fields.

## v0.17.0 — 30 Dec 2026: post-audit directive (stages 1–4)
See `docs/COMPLETION-REPORT-2026-12-30.md`. Highlights: one feature-status source; company details from config with payments blocked until published; Terms/Privacy/Cookies reconciled with the code; complete, versioned partner terms; file signature checks; verified operator profiles; Stays page; plan-with-partner; booking confirmation email; partner settlements and payouts; cancellation requests; CLS fix; foreign-key indexes.

## v0.16.0 — 29 Dec 2026: masterplan v2 phases 2 and 3

**Security fix.** Two database guards (staff roles and reviews) decided "privileged caller" with `current_user`, which is always the owner inside `security definer` functions, so any signed-in user could have made themselves admin through the API. Fixed in `20261229000500_fix_guard_regression.sql` and proven with a rolled-back test as a throwaway user (self-promotion, self-assigned staff role, fake review and self-publishing all blocked; own profile edits still work).

**Phase 2**
- Two new listing types: transport (transfers, drivers, vehicle hire) and local guides or hosts, with planning commission defaults to confirm before launch.
- "Good to know" details per listing (languages, private or group, minimum age, schedule, meeting point, accessibility, safety, plus type-specific fields), shown on trip pages. New "Private or group" filter and "Book by kind" menu links.
- Staff roles (super, operations, verification, content, finance, support), enforced on every admin page and action, and in the database for role changes.
- Email alerts for partner, listing, booking and enquiry notifications; optional email to the traveller when staff change a trip request's status.
- Finance report (`/admin/finance`): gross, park fees, commission, processing fees, partner payable and refunds per currency, filters, CSV download (logged, spreadsheet-formula safe).

**Phase 3**
- Reviews: only the traveller on a completed booking can review (checked in the database); staff publish or reject; partners reply once, publicly; contact details refused. Published reviews show on trip pages, with an average only from three reviews.
- Traveller accounts show each trip request's reference and status.
- Analytics events for search, filters, trip requests, partner applications, reviews and sign-in links. No personal data is sent.
- Contrast fix for ochre buttons in the menu, account and journey pages.

## Budget matching

- `lib/match.ts`: ranks live trips from verified partners against a trip-planner request. A trip must be in a chosen country (or visit the chosen place) and be priced for the group size. It uses the partner's own price for the traveller's month and group, converted to US dollars, and keeps trips within the budget band or up to 15% over ("a little over"). Then it scores place, month, length and interests. Tests: `tests/match.test.ts`.
- `/plan`: after sending, travellers see up to four matching trips with per-person and group price and the reasons each fits. The team's copy of the request lists the suggested trips.
- `/experiences`: new "Budget per person" filter (same bands as the planner, compared with each trip's from-price in dollars) and price sort.


## v0.15.0 — 28 Dec 2026: all contact stays on East Africa Discover
- New message threads for every booking and enquiry (`/messages`), with email alerts that never carry the message text.
- Contact filter (`lib/contactGuard.ts`) refuses phone numbers (spaced, dotted, spelled-out, Swahili, "double seven"), email addresses (including "at … dot com"), links, social handles, messaging apps, mobile-money accounts and requests to talk or pay elsewhere. Checks live as you type; applied to messages, enquiries, booking notes, listings and partner profiles; anything older is redacted on display.
- Partners no longer see traveller emails; travellers no longer see partner websites or phones. Database change hides those columns from the public API and adds a last-line check on messages, enquiries and booking notes.
- House rules, Terms and Partner terms updated.

## 0.14.0 — Journeys, Celebrations and branded emails (Dec 2026)

- **Journeys (`/journeys`, `/journeys/[slug]`):** six researched routes (Great Migration, Rwanda gorillas, Uganda primates and savannah, Kilimanjaro, Northern Tanzania, Kenya safari and coast), each with an estimated length, best months, a stop-by-stop route linked to the guides, things to know, an enquiry form and a "Start planning" link that pre-fills `/plan`.
- **Celebrations (`/celebrations`):** honeymoons, anniversaries, milestone birthdays, family gatherings, proposals and weddings (with a paperwork caveat), where to celebrate, what to tell us and an enquiry form. Both pages are in the sitemap, search and `/llms.txt`.
- **Branded emails:** every email the site sends now uses one dark, branded layout with the logo (`lib/emailLayout.ts`). Sign-in links, new-account confirmations, password resets and a new "password changed" security notice are sent by the site itself through Resend (`lib/authMail.ts`) with one-time links through `/auth/confirm` that work on any device; Supabase's plain emails are only a fallback while Resend isn't configured. Supabase's free plan refuses custom templates on its built-in email, so the matching templates in `docs/email-templates/` are ready for when custom SMTP or a paid plan is set up (`python3 scripts/email-templates.py --push`). Message, trip-request, booking and team-alert emails got their own headlines.

## 0.13.0 — Admin access, SEO and video ads (Dec 2026)

- **Admin:** the owner's account exists and has the admin role. Sign-in now also accepts an email and password; anyone signed in can set a password (12+ characters) under Account > Password. Supabase now requires at least 12 characters. Password attempts are rate-limited. **Forgot password:** a "Forgot password?" link on the password form leads to `/reset-password`, which emails a one-time link (same reply whether or not an account exists); the link signs the person in and opens `/reset-password/new` to choose a new password. Reset emails need custom SMTP to reach anyone outside the Supabase team.
- **SEO:** breadcrumb structured data on every guide, destination, experience and story page; Article data on stories; TouristTrip with Offer on live partner trips (demo and unverified trips are noindex); ItemList on experience pages; Organization/TravelAgency and WebSite on the homepage. Share images and canonical URLs on every indexable page. Sitemap now includes live trips, image entries and experience pages. robots.txt keeps private areas out and lets AI search engines read public guides; `/llms.txt` summarises the site for them. Place page titles now lead with "when to go & what to do". Search Console and Bing verification read from `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`.
- **Video ads:** seven 9:16 ads (four for travellers, three for partners) in `docs/ads/`, set in the site's fonts and colours with licensed photos only.

## 0.12.0 — Every footer page built (Dec 2026)

- **Policies (`/legal/*`):** Terms of use, Privacy policy, Cookie policy, Cancellation & refunds, Partner terms and a new House rules page. Each describes how the site actually works today (enquiries, 30-minute instant holds, 48-hour request bookings, partner cancellation policies, park fees without commission, test-mode payments, data kept and for how long, the only cookies and storage used). Company legal name, address and governing law say they will be published once registered; they are not invented. Needs a lawyer's review before launch.
- **Company pages:** About, Contact (form plus where to go for each kind of question, emergencies, data requests), Responsible travel, Local experts (verified partners only, from the database, with an honest empty state) and Stories (three researched, sourced articles).
- **Experience pages (`/experiences/<category>`):** safari, wildlife, adventure, mountains, beaches & water, culture, food and wellness. Each has a cinematic hero, what to expect, live trips from verified partners (filtered by the new category filter, never samples), where to go linking to destination guides, good-to-know rules, and an enquiry form. `/experiences/celebrations` redirects to `/celebrations`.
- FAQ and Trust text updated now the policies are published. Sitemap and search include all new pages.
- Checks: 24 pages axe-clean at desktop and phone; Lighthouse phone 93–100 (category hero LCP 2.9s on a cold image cache); tests pass. Fixed a phone overflow on long page titles.

## 0.11.3 — Fix: homepage photos turning black (Dec 2026)

- After the homepage slideshow went round once, some slides (Tanzania, Zanzibar and others) came back as a black screen with only the text showing, also after scrolling away and back. Cause: slides not on show were hidden with `visibility: hidden`, and Chromium sometimes left the photo inside a returning slide hidden. Inactive slides are now hidden with `opacity: 0` and `pointer-events: none` (`components/home/HeroSwitcher.tsx`), which avoids it. They stay `aria-hidden`.
- Checked by letting the slideshow run three full cycles on phone and desktop and scrolling away and back: no dark frames. axe clean.

## 0.11.2 — Warmer Rwanda and celebration photos (Dec 2026)

- **Rwanda:** sunrise glowing orange through mist behind silhouetted trees outside Kigali (maxime niyomwungeri, Unsplash; location confirmed on the photo page). Replaces the aerial green-fields photo on the homepage Rwanda slide, menus, destination grids and the Rwanda guide hero, with a tall crop for phones.
- **Honeymoons & milestones:** friends laughing on and around a Land Rover roof at sunset in Kenya (Alexandre Barbosa, Unsplash). Replaces the empty breakfast table, whose location was never verified. Also used in the Talk to us panel and on `/celebrations`; now has a phone crop. The journey line now opens "Sundowners on the plains with your favourite people".
- Old files removed; `docs/asset-register.csv` updated. Rwanda guide: Lighthouse phone 99, LCP 1.7s (warm cache); homepage 97; axe clean.

## 0.11.1 — New logo (Dec 2026)

- **Mark:** an acacia against a rising sun over still water. Where the tree crosses the sun it is cut out of it, so the mark holds in a single colour on dark or light backgrounds and at any size.
- **Wordmark:** "EAST AFRICA" in the site's expanded Archivo capitals, with "DISCOVER" set between two fine rules. Text is converted to outlines, so the files need no font.
- **Versions** (`public/brand`): horizontal and stacked, each for the dark site (bone and gold) and for paper (ink and ochre), plus the mark alone. The browser-tab icon zooms in on the sun and tree so it reads at 16px; app icons (`app/apple-icon.png`, `public/icons/*`) use the full mark on ink, the maskable icon inside the safe zone. The web app manifest now uses the site's ink colours.
- **Made as code:** `python3 scripts/brand/make_logo.py` then `node scripts/brand/make_icons.mjs` regenerate everything. Review sheet: `docs/screenshots/logo-v2.jpg`. The owner-supplied map logo it replaces stays in git history.
- Header logo one step larger so "DISCOVER" stays legible; the header still fits at every width from 1024 to 1920px.

## 0.11.0 — Cinematic redesign, site-wide (Dec 2026)

Direction B from the previews, chosen by the owner, now runs across the whole site.

- **Dark cinematic theme:** every page runs on near-black ink (`#0b0f0e`) with warm bone type and a gold accent. The colour scale is inverted in one place (`app/globals.css`, "Cinematic theme"), so every existing page turned over together. Type set over photographs (`.on-dark`) keeps the original values, as do the design previews (`[data-theme='light']`). Native controls, the theme colour and text selection follow.
- **Type:** titles are Archivo in expanded capitals (`.display`, `.title-cine`, `.caps`), with one word allowed to turn to an Instrument Serif italic in lower case. The font is subset to Latin and limited to the weights and widths in use: 30KB. Buttons, the header, breadcrumbs and labels use the same tracked capitals.
- **Homepage:** a letterboxed opening ("East Africa" over the dhow, with the destinations set in the lower bar like film credits; picking one still opens its photo from where you click); four full-screen chapters (Plains, Forest, Summit, Coast) that stack over each other as you scroll; Journeys and the closing "Go further east" restyled to match.
- **Guide and place pages:** letterboxed heroes with the widest cut of the title.
- **Fixes on the way:** the header no longer wraps or runs off the edge between 1024 and 1680px (Talk to us shows from 1680px, and in the mobile menu); menu and search backdrops stay dark; photo placeholders are dark; feature panels stay deep green.
- **Checks:** no accessibility issues on 29 pages at desktop and phone width (contrast checked after scrolling every section into view), no overflow, no page errors; Lighthouse phone 100 homepage (LCP 1.5s) and 98–99 Kenya (1.7s), desktop 100; tests 29/29. Homepage JavaScript 177KB (budget 170).

## 0.10.0 — Three design directions to compare; sharper phone heroes (Dec 2026)

- **Design previews** at `/preview` (private, not indexed): A · Safari journal (Fraunces + Caveat, paper and red earth, off-centre editorial spreads), B · Cinematic (near-black, expanded Archivo caps, letterboxed hero, chapters that stack as you scroll), C · Bright & bold (Bricolage Grotesque, savannah gold, ocean teal, forest green and clay, rounded colour-framed cards, trip finder). Each shows a homepage first screen and one section with real photos and copy. A floating bar switches between them. The site's own header and footer hide on these pages. Fonts are OFL, kept in `app/preview/fonts` with their licences.
- **Sharper phone heroes:** 30 more photos get a tall phone crop, so guide and place heroes are sharp on phones without heavier downloads (Serengeti phone LCP 2.0s). Place-page crop positions now apply from tablet width up; the phone crop stays centred on its subject. Landscape-only heroes fetch a larger image on phones instead of stretching a small one.

## 0.9.2 — Error alerts and visit tracking (Dec 2026)

- **Sentry** (`instrumentation.ts`, `instrumentation-client.ts`, `lib/reportError.ts`, `app/global-error.tsx`): server, edge and browser errors go to the `eadiscover` Sentry project, and the team gets an email for new, returning or regressed errors. The browser part costs nothing on normal visits: the SDK downloads only when an error happens (at most 10 reports per page view). No personal data is attached.
- **Vercel Web Analytics:** Vercel's cookieless page-view script loads on Vercel deployments. Counting starts once Analytics is enabled in the Vercel dashboard.
- Homepage JavaScript 175KB (was 172KB); Lighthouse unchanged at 99–100.

## 0.9.1 — Email alerts and form fixes (Dec 2026)

- **Every public form was tested against the live database:** newsletter, "keep me posted" sign-ups, FAQ and Trust questions, Talk to us and the trip planner all save to `submissions`. Test rows were deleted.
- **Email alerts (`lib/email.ts`, Resend):** the team is emailed for every question, Talk to us message, trip request, interest sign-up, support case, partner application, partner sent for review and booking. Travellers get a confirmation copy of their question or trip request. Partners are emailed when a booking or request arrives. Emails send after the page responds, and a failed email never loses the record. Off until `RESEND_API_KEY`, `EMAIL_FROM` and `TEAM_EMAIL` are set; tested end to end with Resend's test inbox.
- **Fixes:** questions now thank the sender with "a person will read this and reply by email" (it wrongly said "we'll write to you when this opens"). Sign-up topics no longer carry formatting asterisks.

## 0.9.0 — Cinematic guides, instant search, page transitions, FAQ and Trust (Dec 2026)

- **Guide and destination pages** open on a full-screen photo with the title set on it (`CinemaHero`), matching the homepage. The header turns transparent over any dark hero. Country facts follow in their own "at a glance" band.
- **Instant search** opens over any page from the header icon, Ctrl/⌘ K or "/". Results appear as you type across countries, places, experiences, journeys, pages and live trips, forgive typos ("serengetti" finds Serengeti), and are grouped with the best match first. Arrow keys, Enter and Esc work; "See all results" still goes to `/search`. The overlay and its index load only on first use.
- **Page transitions:** pages fade and rise into each other using React view transitions. Turned off for visitors who prefer reduced motion.
- **FAQs (`/faqs`) and Trust (`/trust`)** are real pages now, replacing "opening soon". Every answer describes how the site works today: verification checks, booking holds (30 minutes instant, 48 hours by request), prices and commission, currency conversions, cancellations via partner policy, test-mode payments and data handling. FAQ structured data added; both pages are in the sitemap.
- Forms accept a custom label for the message box.

## 0.8.2 — New Tanzania and Zanzibar photos (Dec 2026)

- **Tanzania:** a male lion on a granite kopje in the Serengeti (Mike Holford, Unsplash) replaces the river-crossing photo on the homepage hero, menus and destination grids. The river crossing stays on the migration journey and the Tanzania guide, where it fits the story.
- **Zanzibar:** a dhow sails past as a woman crosses the low-tide flats at Jambiani (Aron Marinelli, Unsplash), replacing the owner-supplied jetty aerial on the hero, menus and grids. Both have tall crops for phones.

## 0.8.1 — Kenya photo shows Kenyan wildlife (Dec 2026)

- The Kenya photo on the homepage hero, menus and destination grids is now red-dusted elephants at a Tsavo waterhole, with a tall crop for phones. It replaces the Amboseli view of Kilimanjaro, which sits in Tanzania. The Amboseli card keeps its own Kilimanjaro view, since that is the real view from Amboseli.
- Kenya's one-line description now reads "Red-dusted elephants in Tsavo, the great herds of the Mara and a coast where Swahili history meets the reef."

## 0.8.0 — Editorial redesign: cinematic hero, new type, varied sections (Dec 2026)

- **Type:** display headings are now Instrument Serif (SIL Open Font License, `app/fonts/INSTRUMENT-SERIF-OFL.txt`), roman and italic from one family, set larger. Inter Tight and Cormorant are no longer loaded.
- **Hero:** full-screen and edge to edge. The headline sits on the photograph; destinations are a quiet numbered row along the foot with a thin progress line. The photograph pushes in slowly on load. The live clock label is gone.
- **Header:** floats transparent over the homepage hero, then turns solid on scroll. One main button ("Plan a journey"); "Talk to us" is a plain link. The two-line pill labels are gone.
- **Homepage sections:** landscapes are an edge-to-edge photo strip with titles set on the photographs; journeys are an editorial split with a large index number and underline tabs; the closing section is full-bleed.
- **Cards:** photo cards across the site set the title on the photograph instead of a beige caption tab. Buttons are fully rounded. Smaller radii overall.
- **Dropdowns:** every select on the site has the same custom shape and chevron, keeping the native picker on phones.
- **/experiences:** filters apply as soon as a choice changes on wide screens; on phones they open in a bottom sheet. The duplicate "Browse by feeling" heading and its empty gap are gone.
- **Fix:** homepage sections no longer stop about 88px short of the top of the screen when scrolling settles.
- **Not done:** no hero video. No freely licensed clip was sharp and suitable (Wikimedia's 1080p wildlife clips are documentary footage). The hero video slot needs commissioned or licensed footage.
- **Checks:** axe 0 issues on 8 pages at 1440 and 390. Lighthouse homepage phone 99–100 (LCP 0.9s), desktop 100; /experiences phone 98–100, desktop 100. Tests 22 pass.

## 0.7.4 — Sharper photographs and new Uganda, Rwanda and Kenya images (Dec 2026)

### Changed
- **Every licensed photo re-made from the photographer's original file.** Earlier copies were captured from Unsplash's on-screen preview and compressed twice, which made them soft. Originals are now downloaded at 3200px, downscaled once to 2560px with a light sharpen, and saved at higher quality. Display quality raised from 70 to 80 (70–75 for the first photo on a page, to keep it fast on phones).
- **Uganda:** the country photo is now a mountain gorilla met on a trek in Bwindi (Emmy Shingiro), replacing the dark, hard-to-read close-up. Bwindi has a new close-up (Gabriel Schumacher) and Murchison Falls now shows the rainbow over the falls (Jonathan Göhner).
- **Rwanda:** new country photo of green hills from the air (Rowan Simpson); a colour mountain gorilla for Volcanoes National Park (Magdalena Kula Manchee); Lake Kivu (Serrah Galos); and Kigali's own photo of Nyamirambo's rooftops (Protais Benjamin Mugenzi) instead of reusing the skyline.
- **Kenya:** Diani now shows its beach rather than a hotel garden (Ezekiel Kilimo); Laikipia shows a black rhino at Lewa (David Clode).
- `scripts/fetch-originals.sh` and `scripts/unsplash-originals.tsv` re-download every original, so the set can be rebuilt.

### Checks
- No broken images and 0 accessibility issues on the homepage, the Uganda, Rwanda and Kenya guides, Bwindi and Kigali, at 1440 and 390px.
- Phone speed (warm): homepage 99, Kenya 99, Rwanda 97, Uganda 96. First-photo load on a simulated slow phone is 1.7–2.0s on the homepage and Kenya, 2.5–2.6s on Rwanda and Uganda (target 2.0s).
- Owner-supplied photos (golden-hour elephants, Zanzibar jetty, elephant herd, Kilimanjaro) are only 2000px wide as supplied; they were re-processed with the same sharpening but larger originals would look better.

## 0.7.3 — New logo and favicon (Dec 2026)

### Changed
- **Owner-supplied logo installed** in place of the interim "Horizon" mark. The artwork (gold East Africa map with savannah silhouettes, "EAST AFRICA / DISCOVER") was traced to vector, the grey grid background removed, and recoloured to the site palette: ochre-gold map gradient, forest silhouettes and "DISCOVER", ochre "EAST AFRICA". Ivory/light-ochre versions for dark backgrounds.
- Files in `public/brand/`: horizontal lockup (header, mobile menu), stacked logo (footer, style guide), emblem alone (homepage "Begin" panel).
- **Favicon and app icons** redrawn from the emblem: a simplified gold map with the elephants and buffalo, because the full scene can't be read at 16–32px. `app/icon.svg`, `app/apple-icon.png`, and 192/512/maskable PNGs on a sand tile.

### Checks
- axe 0 issues and no horizontal scroll on the homepage and Kenya guide at 1440 and 390px.

## 0.7.2 — Currency converter for trip prices (Dec 2026)

### Added
- **Trip prices convert to the visitor's currency** (USD, GBP, EUR, KES, TZS, UGX, RWF): the partner's price stays first, with an approximate conversion beside it ("≈ €1,890"), rounded to three significant figures. Shown on the trip page price panel, price table, live booking price, sticky phone bar, and trip cards on `/experiences` and destination pages.
- "Show prices in" pickers on the trip page and `/experiences`; the footer currency menu now does the same job. The choice is remembered on the device and shared across tabs.
- Rates: mid-market reference rates from Exchange Rate API's free endpoint (`open.er-api.com`, no key), cached for 12 hours. If it is unreachable, pages simply show partner prices without conversions. Pages say conversions are a guide, that travellers pay in the partner's currency, and credit the provider as its terms require.
- 3 unit tests for conversion and rounding (22 in total).

### Checks
- Browser test with a saved set of rates: 11 of 11 checks pass, and axe reports 0 issues at desktop and phone widths. The live rate service couldn't be reached from the build environment, so the first real fetch happens on Vercel.

## 0.7.1 — Partner trip photos (Dec 2026)

### Added
- **Photo uploads for trips** in the partner portal: up to 12 per trip, 3 at a time, resized in the browser first. Each photo is re-encoded on the server (WebP, up to 2400 px), which removes location data and other hidden metadata. Photos under about 1200 px are refused.
- Partners confirm they own each photo or have permission, and that recognisable people agreed. They can add a description (used as alt text), make a photo the cover, reorder and delete it (the file is removed from storage too).
- Photo changes on a live trip send it back to our editors, like any other change; editors see thumbnails in the listing review.
- **Trip pages** use the partner's cover, with up to two more photos beside it on wide screens and a swipeable gallery for the rest. Trip cards on `/experiences` and destination pages use the cover. Without photos, the page uses a labelled illustrative photo of the trip's first destination.
- Migration `20261210000900` adds `photos` to listings.

### Checks
- End-to-end trip test now 31 of 31, including EXIF removal, the size limit, cover, delete and re-review.
- axe: 0 issues on the trip page, `/experiences` and the partner photo manager at desktop and phone widths.

## 0.7.0 — Partner trips: routes, seasonal and group pricing, trip discovery (Dec 2026)

### Added
- **Route builder** in the partner portal: day-by-day stops, each linked to one of our 26 destinations (or a free-text place), with where guests stay, meals and what happens. Stops can be reordered.
- **Price table by season and group size**: rows with months, group range, price per person and the park-fee share. The listing's "from" price fills in from the lowest row.
- **Bookings use the matching row** for the traveller's month and group size; if none fits, the site says so and offers an enquiry. A live price appears in the booking form as dates and group size change.
- **Trip pages** show the route, a "Day by day" timeline linked to our destination guides, the price table, what's included and not included, and the starting point. On phones a sticky bar keeps the price and "Book" in reach.
- **`/experiences`** is now a real browse page: published trips from verified partners, filtered by country, destination visited, type and length, with an honest empty state.
- **Destination pages** list "Trips that visit" that place, from any trip whose route passes through it. They refresh within five minutes, or straight away when our team publishes a trip.
- Admin listing review shows the route and price rows.
- Database: `itinerary`, `places`, `price_tiers`, `price_excludes`, `departure_point`, `duration_days` on listings (migration `20261210000800`).

### Checks
- 6 new pricing and route unit tests (19 in total).
- End-to-end test of the whole flow (build a trip, review, publish, find it, book at the right price): 20 of 20 checks pass.
- axe: 0 issues on the new pages at desktop and phone widths.

## 0.6.0 — Stages 4–6: accounts, partners, admin, Moments, bookings, test payments, launch readiness (Dec 2026)

### Added
- Supabase Auth email sign-in, traveller account, synced saves.
- Partner application, verification evidence, partner portal (listings, availability, bookings, earnings, CSV statement, off-platform reporting).
- Admin portal: verification, listing review, bookings and refunds, inbox, Moments moderation, commission rules and settings, roles, audit log.
- Moments with eligibility checks, EXIF stripping and moderation.
- Bookings with seat holds, a sandbox payment provider with signed webhooks, refunds, and the commission engine with unit tests (`pnpm test`).
- `docs/payments-comparison.md`, `docs/LAUNCH-CHECKLIST.md`, `docs/email-templates/magic-link.html`.

### Security
- Fixed guard triggers that treated every caller as privileged (they now check the request's role).
- Security headers, no-index and no-store on private pages, rate limits, `robots.txt` updated.

### Fixed
- Portal tables are keyboard-scrollable on phones and no longer push the page sideways.
- `/partners` is no longer marked no-index.

## 0.5.0 — Stage 3: all country guides, 26 destination pages, seasons and trip planning (Dec 2026)

### Added
- **Country guides for Tanzania, Zanzibar, Uganda and Rwanda** at `/destinations/{market}`, on one shared template (`components/guide/CountryGuide.tsx`, content in `lib/guides/*.ts`). Each has its own map (Natural Earth outline), places grouped by region, a month-by-month season strip, a "Before you go" band with official sources checked 10 December 2026, FAQs and JSON-LD. Kenya moved onto the same template with no visual change.
- **26 destination pages** at `/destinations/{market}/{place}` (`components/guide/PlacePage.tsx`, content in `lib/guides/places.ts`): what to do, getting there with the place highlighted on the map, the country's month strip, places to pair it with, sample listings and sources. Destinations can be saved and now appear on `/saved`.
- **`/destinations`**: the five guides as large photo panels, then every place by country.
- **`/seasons`**: pick a month to see the season in each of the five places, plus sourced highlights worth planning around.
- **`/plan`**: a four-step trip request (where, when, who and interests, contact). Requests are saved to Supabase as enquiries with the trip details; links from guides and destination pages pre-fill the country and place.
- **Supabase**: project `eadiscover` (eu-west-3) with 17 tables, row-level security on all of them, and four migrations in `supabase/migrations`. All forms now save there when the keys are set (they are, on Vercel).
- **Photography**: nine new licensed photos for Tanzania, Uganda and Rwanda (Unsplash licence, credited in `docs/asset-register.csv`).
- Sitemap now lists the guides, destinations, `/destinations`, `/seasons` and `/plan`.

### Checks
- axe: 0 issues across 21 pages at desktop and phone widths.
- The trip form was submitted end to end and the row checked in Supabase, then the test row was deleted.

## 0.4.2 — Lighter background and the dhow hero (Dec 2026)

### Changed
- **Background:** the page base is now a near-white warm ivory (`--color-paper`, #FDFCF9) instead of sand. Sand is kept for cards and bands: the mega menu, journey cards and arrows, the Kenya month panel, the "Before you go" band, the "opening soon" form card and the footer. Photos read brighter and sections separate more clearly.
- **Homepage hero:** the opening "Now" slide uses the Zanzibar dhow at sunset (Mulberry Digital, Unsplash licence) at every hour, on desktop and phone, with the line "Off Zanzibar, a dhow sails home on the evening wind." It replaces the four time-of-day photos; the live Nairobi clock stays. A portrait crop centred between the sun and the dhow was added for phones.

### Checks
- axe: 0 issues on 11 pages at desktop and phone widths, plus the Talk to us panel.
- Lighthouse homepage: mobile 99 (91 on the cold first run), desktop 100; accessibility 100; CLS 0.001.

## 0.4.1 — Photos no longer cut off (Dec 2026)

Owner feedback: "some of the photos appear cropped". Every photo frame was measured against its image; the frames that hid a large part of the picture or its subject were changed.

### Fixed
- **Homepage hero, dawn:** wide screens now use the Maasai Mara acacia at dawn, which suits the wide frame; phones keep the balloon-and-zebras photo, which suits the tall frame. The line now reads "First light on the Mara: mist on the grass and the plains waking up."
- **Homepage journeys:** the photo now sits beside the story panel instead of behind it, so the panel no longer covers a third of it. The gorilla journey uses a landscape photo (only 25% of the portrait one was visible).
- **Homepage landscapes:** the safari card is re-framed to keep the vehicle in view.
- **Kenya guide:** the facts card now sits below the hero photo instead of covering its lower part; the phone hero frame matches the photo's shape; the Maasai Mara card shows the whole lioness; the Lamu panel and the closing "Plan Kenya" panel stack photo above text on phones (previously only about a third of each photo showed) and the closing panel is now photo beside text on wide screens.
- **"Coming soon" pages:** the photo frame follows a 16:9 shape on wide screens and 4:3 on phones.

### Checks
- axe: 0 violations on 11 pages at two widths, plus the drawer. Lighthouse: home 100 mobile / 100 desktop; Kenya 99 / 100; accessibility 100.

## 0.4.0 — Stage 3 begins: the Kenya country guide (Dec 2026)

### Added
- **`/destinations/kenya`**, the first full country guide, replacing its "opening soon" page. Indexable and in the sitemap.
  - Hero: "*Kenya,* wide open" over an inset Maasai Mara dawn photograph, with a facts card (capital, languages, currency, time, main airport).
  - Sticky in-page contents (Places · When to go · Before you go · Questions) that highlights the section in view.
  - **Nine places**, grouped into the southern savannah, highlands and the north, and the Swahili coast. Each has its own photograph, original copy and a numbered pin on **our own map of Kenya** (outline from Natural Earth, public domain). Pointing at or focusing a card lights its pin (CSS only).
  - **When to go**: a 12-month strip (dry season, long rains, short rains, likely Mara crossings) that opens on the current month in East Africa; arrow keys move between months. Sourced to the Kenya Meteorological Department and serengeti.com, with a "seasons vary" note.
  - **Before you go**: eTA, the new Kenyan government travel health insurance (required since 5 October 2026), vaccines and malaria, health updates, and where the UK advises against travel. Each links to the official page and shows the date checked (10 December 2026).
  - Responsible travel (Mara conservancies), a coast interlude (Lamu Old Town, UNESCO 2001), one clearly labelled sample listing, seven genuine questions, a closing "Plan Kenya" panel, and a list of every source.
  - Structured data: BreadcrumbList, TouristDestination (with nine attractions) and FAQPage.
- **Ten Kenya photographs** (Unsplash Licence, each confirmed free, not Unsplash+): Mara dawn and lioness, Amboseli, Tsavo, Nairobi National Park, Lewa with Mount Kenya, Samburu, Lake Naivasha, Diani, Lamu dhow and Lamu Town. Recorded in `docs/asset-register.csv`.
- Kenya now lists nine places (adds Tsavo, Laikipia and Mount Kenya, Lake Naivasha and Nairobi); each place's "guide coming" page uses its own photograph.

### Checks
- axe: 0 violations on 11 pages at 1440 and 390 wide, plus the Talk drawer.
- Lighthouse on `/destinations/kenya`: mobile 88 (cold run), 97, 98; desktop 100. Accessibility, best practices and SEO 100. LCP 1.6 s mobile, 0.4 s desktop; CLS 0–0.002. JavaScript 160–168 KB.

## 0.3.0 — Redesign after the Pebble reference (Dec 2026)

Owner direction: "redo the stages done strictly adhering to the design and layout of pebblelife.com… only 4 scrollable pages on the homepage… grab attention in a clickable instance." Layout and interaction patterns were adapted; no Pebble text, imagery, logo or code was used.

### Changed
- **Homepage is now four full-screen pages** with a fixed 01–04 page indicator and gentle scroll snapping:
  1. **Discover**: Pebble-style huge centred headline over an inset rounded photo frame that opens to full bleed as you scroll. Destination chips (Now · Kenya · Tanzania · Zanzibar · Uganda · Rwanda) swap the headline word and reveal the new photo in a circle that grows from the point you clicked. Auto-advances with a progress bar and a pause button; stops once you choose; never moves with reduced motion. The Living Hero (East Africa time) is the first slide.
  2. **Landscapes**: three tall cards with inset caption tabs that widen as you point at them.
  3. **Journeys**: tabbed carousel of five journeys with an inset story panel, peeking next slide, arrows and counter.
  4. **Begin**: closing photo panel with "Plan your journey" and "Talk to us".
- **Everything else is linked**, not on the homepage: seasons, listings, stories, experts, trust and partner sections moved behind links (the data in `lib/data.ts` is kept for Stage 3).
- **Type:** display face is now Inter Tight (self-hosted, OFL) set heavy and tight; Cormorant Garamond italic survives as a single-word accent. Body stays Inter.
- **Surfaces:** warm sand background, 22px panels, 14px cards, 10px buttons; pill chips; glass labels on photos.
- **Header:** light bar that frosts on scroll, two-line "Talk to us" and "Plan a journey" buttons, floating rounded mega-menus.
- **New "Talk to us" drawer** (right-side panel on wide screens, bottom sheet on phones) with topic cards and an enquiry form, available from any page.
- **Footer:** sand panel with newsletter sign-up and link columns.
- **Linked pages** (stub template, search, saved, credits, styleguide) restyled to match: centred title over an inset photo frame, inset-caption card grids.

### Removed
- Old homepage sections (`Hero`, `ExploreMarkets`, `ExperienceMosaic`, `SeasonsTeaser`, `Listings`, `Carousel`, `JourneyMap`, `Sections`, `Moments`).

## 0.2.0 — Stages 0–2 (Dec 2026)

### Added
- **Stack:** Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4 with CSS-variable tokens, Motion (sheets only, lazy-loaded), sharp.
- **Brand:** three original logo directions (Horizon recommended and in use, Waypoint, Meridian); favicon, apple-touch, PWA and maskable icons; web manifest.
- **Tokens:** full forest/ochre/sand scales, ivory, charcoal, stone, functional colours; fluid type scale (Cormorant Garamond display, Inter body, self-hosted); spacing, radii, motion tokens from the masterplan.
- **Component kit:** buttons (6 variants, loading/disabled/press), badges (sample, draft, preview, verification), save button with optimistic local saves, bottom sheet (spring, drag-to-dismiss, focus trap, scroll lock, Escape), carousel (scroll-snap, peek, buttons, indicator), combobox typeahead, month and traveller pickers, interest/enquiry/newsletter form with server action and inline validation.
- **Homepage (Section 8):** Living Hero (EAT time of day, server-rendered, four states), discovery search (desktop bar / mobile sheet → real `/search`), Explore East Africa, experience mosaic, Seasons teaser (sourced), sample listings carousel, Celebrate differently, Local experts preview, multi-country journey map, Moments (hidden by rule), Stories (drafts), Travel with confidence + Responsible travel, partner invitation, newsletter, premium footer.
- **Navigation:** sticky header (transparent over imagery, hides on scroll down), Destinations and Experiences mega-menus, full-height mobile menu sheet, skip link.
- **Pages:** `/search`, `/saved`, `/credits`, `/styleguide` (noindex), branded 404 and error pages, and 65 honest "opening soon" pages for every linked route, each with a working interest or enquiry form.
- **Photography:** 30 local images (26 Unsplash, 4 owner-supplied), AVIF/WebP via `next/image`, blur-up placeholders, art-directed portrait crops; `docs/asset-register.csv`.
- **SEO:** metadata, Open Graph, `Organization` + `WebSite`/`SearchAction` JSON-LD, robots, sitemap (only indexable pages), stub pages `noindex`.
