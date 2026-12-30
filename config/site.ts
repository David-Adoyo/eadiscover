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
    // Registered details of the operating company. Published on Contact, About, the legal pages and the footer
    // as soon as each is set. Payments stay closed until legalName, registrationNumber, registeredAddress,
    // registeredCountry and governingLaw are all set (see companyReady()).
    registrationNumber: '{{COMPANY_REGISTRATION_NUMBER}}',
    registeredAddress: '{{COMPANY_REGISTERED_ADDRESS}}',
    registeredCountry: '{{COMPANY_REGISTERED_COUNTRY}}',
    governingLaw: '{{GOVERNING_LAW}}',
    taxNumber: '{{COMPANY_TAX_NUMBER}}',
    tourismLicence: '{{TOURISM_LICENCE}}',
    dataProtectionRegistration: '{{DATA_PROTECTION_REGISTRATION}}',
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

/** The details a traveller needs to know who they contract with. */
export const COMPANY_REQUIRED = ['legalName', 'registrationNumber', 'registeredAddress', 'registeredCountry', 'governingLaw'] as const;
export const companyReady = () => COMPANY_REQUIRED.every((k) => !isPlaceholder(site.company[k]));
/** Published company facts, in display order, skipping anything not yet set. */
export function companyFacts(): [string, string][] {
  const c = site.company;
  const rows: [string, string][] = [
    ['Operated by', c.legalName], ['Company number', c.registrationNumber], ['Registered office', c.registeredAddress],
    ['Registered in', c.registeredCountry], ['Tax number', c.taxNumber], ['Tourism licence', c.tourismLicence],
    ['Data protection registration', c.dataProtectionRegistration], ['Email', c.contactEmail],
  ];
  return rows.filter(([, v]) => !isPlaceholder(v));
}
