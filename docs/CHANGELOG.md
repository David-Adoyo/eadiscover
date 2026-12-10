# Changelog

## 0.3.1 — Pebble navigation and hero scroll behaviour (Dec 2026)
- **Navigation:** tall bar at the top of every page (112px desktop, 88px mobile). After ~48px of scroll it condenses into a 64px frosted floating bar, inset from the edges with rounded bottom corners, a hairline outline and soft shadow; the small labels over "Talk to us" and "Plan a journey" fold away. 450ms decelerate easing; the bar stays pinned rather than hiding. Secondary links (Local experts, Saved) on wide screens; icon-only logo between 1024 and 1279px.
- **Hero:** the headline and destination chips stay pinned below the bar while a full-viewport photo frame rises underneath. The frame starts inset with rounded top corners and widens to full bleed as it reaches the top; the headline is drawn twice and cross-clipped so it turns white exactly where the photo passes behind it, then fades. The story card rides the bottom of the screen until the frame settles. Reduced motion: no pinning, no scroll effects.
- Scroll snapping removed from the homepage (it fought the scroll choreography).
- Recording: `docs/screenshots/v2-pebble/hero-scroll-1440.webm`.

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
