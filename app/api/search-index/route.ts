import { NextResponse } from 'next/server';
import { journeys as journeyList } from '@/lib/journeys';
import { markets, categories, stories } from '@/lib/data';
import { legalDocs } from '@/lib/legal';
import { guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';
import { img, type ImageId } from '@/lib/images.generated';
import { findTrips } from '@/lib/trips';
import { supabasePublic } from '@/lib/supabase/public';
import { KINDS } from '@/lib/partner';
import type { SearchItem } from '@/lib/fuzzy';

/** Everything the instant search can find. Trips change, so the list is rebuilt every five minutes. */
export const revalidate = 300;

const thumb = (id: ImageId) => img[id].src;

export async function GET() {
  const items: SearchItem[] = [];
  for (const m of markets) items.push({ kind: 'Country', label: m.name, sub: m.parent ? 'Zanzibar, Tanzania · guide' : 'Country guide', href: m.href, thumb: thumb(m.image), keywords: `${m.line} ${m.bestFor.join(' ')}`, boost: 6 });
  for (const g of guides) {
    for (const p of g.places) {
      if (!placeDetails[`${g.slug}/${p.slug}`] && !p.href) continue;
      items.push({ kind: 'Place', label: p.name, sub: g.slug === 'zanzibar' ? 'Zanzibar, Tanzania' : g.name, href: p.href ?? `/destinations/${g.slug}/${p.slug}`, thumb: thumb(p.image), keywords: p.line, boost: 3 });
    }
  }
  for (const c of categories) items.push({ kind: 'Experience', label: c.name, sub: c.line, href: `/experiences/${c.slug}`, thumb: thumb(c.image), keywords: 'experiences things to do', boost: 2 });
  for (const j of journeyList) items.push({ kind: 'Journey', label: j.title.replace(/\*/g, ''), sub: `${j.countries} · ${j.length}`, href: `/journeys/${j.slug}`, thumb: thumb(j.image), keywords: `plan journey trip itinerary route ${j.stops.map((s) => s.place).join(' ')}`, boost: 4 });
  items.push({ kind: 'Journey', label: 'Honeymoons and celebrations', sub: 'Milestones, families, occasions', href: '/celebrations', thumb: thumb('celebrations'), keywords: 'honeymoon anniversary birthday wedding proposal family', boost: 4 });
  items.push({ kind: 'Journey', label: 'Gorilla trekking', sub: 'Uganda & Rwanda · permits, habituated families', href: '/plan?journey=gorillas', thumb: thumb('uganda'), keywords: 'gorilla trek bwindi volcanoes permit', boost: 4 });
  items.push({ kind: 'Page', label: 'All journeys', sub: 'Six routes across East Africa', href: '/journeys', thumb: thumb('tanzania'), keywords: 'itineraries routes ideas', boost: 2 });
  const pages: [string, string, string, string?][] = [
    ['Plan a journey', 'Tell us where and when', '/plan', 'enquiry quote itinerary trip planner'],
    ['When to go', 'Seasons and months across the region', '/seasons', 'weather seasons rains dry month calendar'],
    ['All destinations', 'Kenya, Tanzania, Zanzibar, Uganda, Rwanda', '/destinations', 'countries map'],
    ['All trips and experiences', 'Trips from verified local partners', '/experiences', 'safaris tours packages'],
    ['Stays', 'Lodges, camps, beach houses, guesthouses', '/stays', 'accommodation hotel lodge camp villa guesthouse where to stay'],
    ['Saved', 'Places and trips you’ve saved', '/saved', 'favourites wishlist'],
    ['Your account', 'Sign in, bookings and enquiries', '/account', 'login sign in bookings'],
    ['Become a partner', 'For safari companies and local operators', '/partners', 'operators list your trips join'],
    ['Questions', 'How booking, prices and payments work', '/faqs', 'faq help payments refunds cancellation'],
    ['Travel with confidence', 'Verification, prices and what is live', '/trust', 'trust safety verification verified'],
    ['Contact', 'Talk to us', '/contact', 'email help support whatsapp'],
    ['About us', 'Who we are and how it works', '/about', 'company mission how it works'],
    ['Local experts', 'Verified guides and partners', '/experts', 'guides operators verified'],
    ['Responsible travel', 'Wildlife and community standards', '/responsible-travel', 'ethical sustainable conservation'],
    ['Stories', 'Field guides and essays', '/stories', 'articles blog read'],
  ];
  for (const [label, sub, href, kw] of pages) items.push({ kind: 'Page', label, sub, href, keywords: kw });
  for (const d of legalDocs) items.push({ kind: 'Page', label: d.title, sub: 'Policies and rules', href: `/legal/${d.slug}`, keywords: 'legal policy rules terms' });
  for (const st of stories.filter((x) => x.status === 'published')) items.push({ kind: 'Page', label: st.title, sub: `Story · ${st.kicker}`, href: `/stories/${st.slug}`, thumb: thumb(st.image), keywords: st.dek });
  const trips = await findTrips({ limit: 120 });
  for (const t of trips) items.push({ kind: 'Trip', label: t.title, sub: `${t.partner}${t.route.length ? ' · ' + t.route.slice(0, 3).join(', ') : ''}`, href: `/listings/${t.slug}`, thumb: thumb(t.image), keywords: `${t.summary ?? ''} ${t.route.join(' ')} ${t.productType}`, boost: 1 });
  const db = supabasePublic();
  if (db) {
    const { data: pros } = await db.from('partners').select('name, slug, kind, market, base_place').eq('status', 'verified').eq('is_demo', false).is('deleted_at', null).not('slug', 'is', null).limit(300);
    for (const p of pros ?? []) items.push({ kind: 'Page', label: p.name, sub: `Verified ${(KINDS.find(([k]) => k === p.kind)?.[1] ?? 'partner').toLowerCase()}${p.base_place ? ` · ${p.base_place}` : ''}`, href: `/experts/${p.slug}`, keywords: `operator guide company ${p.market}`, boost: 2 });
  }
  return NextResponse.json({ items }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
}
