# Benchmark craft notes (Stage 0)

Reference studied for craft only, never copied: **Mammut Local Adventure** (`localadventure.mammut.com/en/`), captured via Firecrawl (Playwright egress to the site was blocked). No copy, imagery or assets were reused.

| Pattern observed | Why it works | How East Africa Discover adapts it |
|---|---|---|
| Giant editorial headlines revealed word by word from a mask, with one or two words in italic emphasis | Creates a single choreographed moment and a confident voice | `WordReveal` (CSS-only, runs once, reduced-motion safe) on the Living Hero; static `Emph` italics in every section heading |
| Numbered, offset image mosaic with the title bottom-left over the photo | Rhythm and depth without cards-in-a-row monotony | `ExperienceMosaic`: three staggered columns, `01–09` numbering, image-led tiles; snap row on mobile |
| Vertically staggered cards in a row ("Now it's *your* turn") | Breaks the grid, guides the eye | `ExploreMarkets`: five portrait cards with vertical offsets; "Now it's *your* route" heading on the journey section |
| Slow image scale on entry | Cinematic, physical | Hero settles 1.06 → 1.0 over 2.4s; card images scale 1.04 on hover |
| Minimal footer with arrow links | Calm close | Dark forest footer, arrow-underline links, oversized ghost wordmark |
| Full-screen story slides with progress bars | Strong storytelling | Not adopted for Stage 2 (auto-advance conflicts with 5.7); progress-bar indicator reused in the listings carousel |

Other benchmarks named in the brief (Section 1) inform tone: restraint, generous whitespace, honest labelling.


## pebblelife.com (adopted reference, Dec 2026)
Patterns adapted, not copied:
- Centred oversized headline sitting on an inset, rounded media frame that becomes full-bleed.
- Warm off-white page, dark olive text, one warm accent button plus a dark button.
- Tall cards with an inset light caption tab at the bottom.
- "One space. Many lives."-style tabbed carousel: wide photo, inset text panel, peeking next slide, square arrow buttons.
- Large closing photo panel with centred mark, headline and two buttons, then a sand footer with sign-up and link columns.
- Slide-out side panel for talking to a person.
Not adopted: testimonials carousel (we have no real travellers yet), FAQ accordion on the homepage (kept to four pages), the chat assistant.
