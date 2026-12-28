# Launch checklist

## Messaging and contact rules (added 28 Dec 2026)
- [ ] **Run the database change** `supabase/migrations/20261228000100_messages_contact_guard.sql` in Supabase (SQL editor → paste → Run). Until then, conversation pages say "Messaging is being switched on" and the email/phone columns are still readable through the public API.
- [ ] After running it, send one test message each way between a test traveller and a test partner.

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
