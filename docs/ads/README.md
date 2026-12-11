# Video ads

Nine vertical (9:16, 1080×1920, 30 fps, H.264) ads in the site's fonts (Archivo, Instrument Serif, Inter) and colours. Each has an original background track (see Music below) and is captioned so it still works with sound off. Every photo is licensed for commercial use and listed in `docs/asset-register.csv`. Ads 01–07 show no identifiable person; ads 08 and 09 do (see the note below).

| File | Audience | Ends with |
|---|---|---|
| 01-tourists-east-africa-wide-open | Travellers | Plan your journey |
| 02-tourists-great-migration | Travellers | Read the migration guide |
| 03-tourists-gorillas | Travellers | Plan your gorilla trek |
| 04-tourists-swahili-coast | Travellers | Plan your coast days |
| 05-partners-safari-companies | Safari and tour operators | Apply as a partner |
| 06-partners-lodges-hotels | Lodges, camps and hotels | Apply as a partner |
| 07-partners-holiday-homes-hosts | Holiday homes, guesthouses, hosts | Apply as a host |
| 08-celebrations-every-party-begins-with-a-plan | Groups planning a celebration | Plan your celebration |
| 09-celebrations-honeymoons-and-milestones | Couples and families marking an occasion | Start planning |

Every ad shows **eastafricadiscover.com** in the bottom bar throughout and large on the end card. That domain is not yet connected to the site (the Vercel project only has eadiscover.vercel.app): connect it before running the ads, or they will send people elsewhere. Claims are limited to what the site actually does (verification checks, price tables by season and group size, park fees without commission, commission from the partner's share).


## Celebration ads (08, 09)

Both open with a hook in the first second ("Every party begins with a plan." words punching in with a confetti burst; or a fast reel of "Honeymoon? / Forty? / Us? / Pop the question?" landing on "Say it in East Africa."), then four quick scenes and an end card. Ad 08 builds a "Your plan" checklist that ticks off one item per scene. Both point to `/celebrations`. Source: `docs/ads/source/celebrate.html` and `cel.json` (render with the scratch renderer used for 01–07).

**People in the photo:** the friends-on-a-Land-Rover photo (Unsplash, credited in the asset register) shows recognisable people. The Unsplash licence allows commercial use, but Unsplash gives no model releases, and paid ads featuring people can need one. Before running 08 or 09 as paid ads, either confirm a release with the photographer or swap that scene for your own photo of people who have agreed.

## Music

Three original tracks, composed in code for these ads (`docs/ads/source/music.py`): no samples, loops or third-party recordings, so there is nothing to license and no copyright claims on Instagram, TikTok or YouTube.

- **Travellers (01–04):** 112 BPM, kalimba melody over a warm afro-house groove.
- **Partners (05–07):** 100 BPM, calmer, with soft keys.
- **Celebrations (08, 09):** 122 BPM, amapiano-style log drum, claps and a bright marimba hook.

Each opens on a deep impact hit in the first frame, builds into the end card and lands a final chord there. Mixed to −14 LUFS, the level the platforms normalise to. To rebuild: render the videos, then run `mux.sh` next to `music.py`. You can also mute a track in your ad tool and use a trending sound instead.
