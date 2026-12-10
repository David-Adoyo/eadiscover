/**
 * Central brand configuration. Values in {{DOUBLE_BRACES}} are owner placeholders
 * from the masterplan (Section 17). They are never invented: anything that reads
 * one checks `isPlaceholder()` and degrades honestly (hides a link, shows a note).
 */
export const PLACEHOLDER = /^\{\{[A-Z0-9_]+\}\}$/;
export const isPlaceholder = (v: unknown): boolean => typeof v === 'string' && PLACEHOLDER.test(v);

export const site = {
  name: 'East Africa Discover',
  shortName: 'EA Discover',
  tagline: 'The best of East Africa, with the people who know it.',
  description:
    'Discover Kenya, Tanzania, Zanzibar, Uganda and Rwanda with verified local experts. Safaris, mountains, coast and culture, planned around you.',
  domain: '{{DOMAIN}}',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
  locale: 'en-GB',
  timeZone: 'Africa/Nairobi', // EAT, UTC+3, no daylight saving
  heroCity: 'Nairobi',

  company: {
    legalName: '{{COMPANY_LEGAL_NAME}}',
    contactEmail: '{{CONTACT_EMAIL}}',
    whatsappNumber: '{{WHATSAPP_NUMBER}}',
    supportHours: '{{SUPPORT_HOURS}}',
  },
  social: {
    // {{SOCIAL_HANDLES}} — set each to a full URL once confirmed.
    instagram: '{{SOCIAL_HANDLES}}',
    tiktok: '{{SOCIAL_HANDLES}}',
    youtube: '{{SOCIAL_HANDLES}}',
    linkedin: '{{SOCIAL_HANDLES}}',
    x: '{{SOCIAL_HANDLES}}',
    facebook: '{{SOCIAL_HANDLES}}',
  },
  integrations: {
    newsletterProvider: '{{NEWSLETTER_PROVIDER}}',
    mapsProviderKey: '{{MAPS_PROVIDER_KEY}}',
    paymentProviders: '{{PAYMENT_PROVIDERS}}',
  },
  partners: {
    responseSla: '{{PARTNER_RESPONSE_SLA}}',
    termsUrl: '{{PARTNER_TERMS_URL}}',
    foundingPartnerCount: '{{FOUNDING_PARTNER_COUNT}}',
  },
  responsibleTravelCommitments: '{{RESPONSIBLE_TRAVEL_COMMITMENTS}}',
  premiumFontLicence: '{{PREMIUM_FONT_LICENCE}}',
  moments: {
    maxPhotos: '{{MOMENTS_MAX_PHOTOS}}',
    /** Suggested default is 6; the homepage section stays hidden until this many approved moments exist. */
    minToDisplay: '{{MOMENTS_MIN_TO_DISPLAY}}',
    emailDelay: '{{MOMENTS_EMAIL_DELAY}}',
    removalSla: '{{MOMENTS_REMOVAL_SLA}}',
    termsUrl: '{{MOMENTS_TERMS_URL}}',
  },
  currencies: ['USD', 'GBP', 'EUR', 'KES', 'TZS', 'UGX', 'RWF'] as const,
} as const;

export type Currency = (typeof site.currencies)[number];

/** Every placeholder still unresolved — surfaced on /styleguide and in docs/STATUS.md. */
export function unresolvedPlaceholders(): string[] {
  const found = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === 'string' && isPlaceholder(v)) found.add(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(site);
  return [...found].sort();
}
