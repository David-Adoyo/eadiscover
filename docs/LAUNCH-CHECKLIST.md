# Launch checklist

- [ ] **Company details** in `config/site.ts` (legal name, company number, registered office, country, governing law). Online payment cannot open until these five are set; they then appear on Contact, About, the footer, Terms, Privacy and Partner terms automatically.
- [ ] Run `supabase/migrations/20261231000100_partner_lifecycle.sql` on its own in the SQL editor (partner statuses Verifying/Expired and expiry reminders).
- [x] Foreign-key indexes applied (`20261230000100_fk_indexes.sql`, 30 Dec 2026).

- [x] **Database changes applied (29 Dec 2026)**: contact guard, enquiry workflow, marketplace phase 2, reviews, security fixes and the guard regression fix (`supabase/migrations/20261228000100` to `20261229000500`). Backups of the affected tables were taken first.
- [ ] **Supabase Pro** turns on leaked-password protection (the only remaining Supabase security warning), daily backups and no auto-pause.
- [ ] **Vercel custom events** (search, filters, trip requests, partner applications, reviews, sign-in) need Vercel Pro to appear in Analytics. Page views work on the free plan.

## Messaging and contact rules (added 28 Dec 2026)
- [ ] Send one test message each way between a test traveller and a test partner.

Everything below needs the owner. Code-side launch work (Stage 6) is done; see `STATUS.md`.

## Must do before going public
- [ ] **Rotate the Supabase JWT secret** (Project Settings > API > JWT Keys). It appeared once in a tool log during the build. It was never committed or shared, but rotating is the safe step. Then copy the new publishable and secret keys into Vercel's environment variables and redeploy.
- [ ] **Email sending (one step covers everything):** verify a domain you own in Resend, then add three environment variables in Vercel and redeploy: `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `East Africa Discover <hello@yourdomain>`) and `TEAM_EMAIL` (who gets alerts; comma-separate several). From then on the site itself sends every email in the brand design: sign-in links, account confirmations, password resets, "password changed" notices, message and trip-request confirmations, booking alerts and team alerts. Tested end to end with Resend's test inbox on 11 Dec 2026.
- [ ] **Supabase fallback (optional):** until the step above is done, sign-in and reset emails fall back to Supabase's plain built-in email (sender "Supabase Auth", a few an hour, team members only). To brand that fallback too, add the same domain as custom SMTP under Authentication > Emails > SMTP (sender name "East Africa Discover") and run `python3 scripts/email-templates.py --push`; Supabase's free plan refuses template changes without custom SMTP.
- [ ] **Site URL:** set Supabase Auth's Site URL to the real domain and add it to the redirect allow list.
- [x] **First admin:** the owner's account was created and made admin on 11 Dec 2026. Sign in at `/sign-in`, then set a password under Account > Password (at least 12 characters). Sign-in by email link also works once custom SMTP is set up (Supabase's built-in email only delivers to Supabase team members).
- [ ] **Domain:** add `{{DOMAIN}}` in Vercel, then set `NEXT_PUBLIC_SITE_URL`. Turn off Vercel Authentication only when ready to go public.
- [ ] **Fill the placeholders** listed in `STATUS.md` (company name, contact email, WhatsApp, social handles, terms URLs, Moments rules).
- [ ] **Partner terms and traveller terms:** have a lawyer write them. The site currently shows `draft-2026-12` as the terms version.
- [ ] **Commission tax treatment** (`{{COMMISSION_TAX_RULES}}`): VAT/withholding on commission differs per country. Get accounting advice before the first invoice.

## Search engines (after the domain is live and public)
- [ ] Add the domain to Google Search Console and Bing Webmaster Tools. Put the verification codes in Vercel as `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`, redeploy, then submit `/sitemap.xml` in both.
- [ ] Create a Google Business Profile for the company once it has a registered address.
- [ ] Fill the social profile links in `config/site.ts`; they are added to the site's organisation data automatically.
- [ ] Keep publishing: each real partner trip, story and guide update adds indexable pages. Rankings take months and cannot be guaranteed.

## Payments (before taking real money)
- [ ] Choose a provider from `docs/payments-comparison.md` and open a merchant account (KYC takes weeks).
- [ ] Build the live adapter behind the existing `PaymentProvider` interface (`lib/payments/index.ts`), add its webhook secret to Vercel, and set `payments_live = true` in `platform_settings`.
- [ ] Test one real low-value payment and one refund end to end.

## Content
- [ ] Local experts read the country guides, destination pages and seasons.
- [ ] Confirm gorilla permit prices with UWA and RDB directly.
- [ ] Re-check entry, health and safety rules (checked 10 Dec 2026).
- [ ] Verify and publish the first real partners. Sample listings are labelled and cannot be booked.

## Monitoring
- [x] Error tracking: Sentry project `sokoboda/eadiscover`, DSN set in Vercel as `NEXT_PUBLIC_SENTRY_DSN`. The team is emailed for new, returning and regressed errors (alert "East Africa Discover: email on new or returning errors"). Server and edge errors are always captured; the browser SDK downloads only when an error happens. 10% of requests are traced for speed. No IP addresses, cookies or form contents are sent.
- [x] Vercel Web Analytics enabled (10 Dec 2026). Cookieless page views; see Vercel > eadiscover > Analytics.
- [ ] Optional: readable stack traces in Sentry need source-map upload, which needs a Sentry auth token (`SENTRY_AUTH_TOKEN`) and the Sentry build plugin.
- [ ] Turn on Supabase Point-in-Time Recovery or daily backups (Pro plan).

## Hosting moved to the aislearena Vercel team (29 December 2026)
- New project: `eadiscover` in the **aislearena** team, linked to GitHub `David-Adoyo/eadiscover`, production branch `claude/zealous-euler-jcxcmu`. Every push deploys.
- Address: https://eadiscover-phi.vercel.app (private: Vercel Authentication on all deployments). `eadiscover.vercel.app` stays with the old project until that project is deleted; then it can be added to the new one.
- Copied: Supabase URL and keys, payments sandbox secret, Sentry DSN.
- [ ] In Supabase (East Africa Discover project) → Authentication → URL Configuration: add `https://eadiscover-phi.vercel.app/**` to Redirect URLs (and set Site URL to it, or to the final domain).
- [ ] In the new Vercel project → Analytics: turn on Web Analytics.
- [ ] When ready: delete the old `eadiscover` project in the previous team, then add `eadiscover.vercel.app` (or eastafricadiscover.com) under the new project's Domains.
