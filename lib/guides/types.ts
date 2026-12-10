import type { ImageId } from '@/lib/images.generated';
import type { MarketSlug } from '@/lib/data';

/**
 * A country (or featured-region) guide. Every practical rule links to an
 * official source with the date it was checked. Text uses *asterisks* for the
 * one serif-italic accent word in a heading.
 */
export type Source = { label: string; url: string };
export type MonthKind = 'dry' | 'long' | 'short';
export type Month = { m: string; short: string; kind: MonthKind; note: string; flag?: boolean };
export type Place = { slug: string; name: string; region: string; image: ImageId; position?: string; line: string; note?: string; source?: string; /** Overrides the default /destinations/{guide}/{slug} link. */ href?: string };
export type Practical = { title: string; body: string; source: string; urgent?: string };
export type Faq = { q: string; a: string; source?: string };

export type Guide = {
  slug: MarketSlug;
  name: string;
  /** Shown in breadcrumbs and the H1 reveal, e.g. "*Kenya,* wide open". */
  title: string;
  lede: string;
  seoTitle: string;
  seoDesc: string;
  checked: string;
  hero: { image: ImageId; position?: string };
  facts: { label: string; value: string }[];
  intro: { heading: string; paras: [string, string] };
  sources: Record<string, Source>;
  regions: { id: string; name: string; line: string }[];
  placesHeading: string;
  places: Place[];
  map: { label: string; countryLabels: { text: string; x: number; y: number; anchor?: 'start' | 'end' }[]; sea?: { x: number; y: number }; peakLabels: Record<string, { label: string; dx: number }> };
  interlude: { image: ImageId; position?: string; heading: string; body: string; source?: string };
  months: Month[];
  /** e.g. "Mara crossings likely". Shown on months with `flag`. */
  flagLabel?: string;
  flagShort?: string;
  monthsNote: string;
  monthSources: string[];
  responsible: { image: ImageId; heading: string; body: string; source?: string };
  practicals: Practical[];
  faqs: Faq[];
  begin: { image: ImageId; position?: string; heading: string; body: string };
};
