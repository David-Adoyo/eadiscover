import type { ImageId } from './images.generated';

/* ───────────────────────── Markets ─────────────────────────
 * Four countries in scope. Zanzibar is a featured region of Tanzania,
 * never a country: it is always labelled "Zanzibar, Tanzania".
 */
export type CountrySlug = 'kenya' | 'tanzania' | 'uganda' | 'rwanda';
export type MarketSlug = CountrySlug | 'zanzibar';

export type Market = {
  slug: MarketSlug;
  name: string;
  kind: 'country' | 'featured-region';
  parent?: CountrySlug;
  label: string; // how the place is written on cards
  line: string;
  bestFor: string[];
  image: ImageId;
  href: string;
  topDestinations: { name: string; slug: string; image?: ImageId }[];
};

export const markets: Market[] = [
  {
    slug: 'kenya', name: 'Kenya', kind: 'country', label: 'Kenya', image: 'keTsavo', href: '/destinations/kenya',
    line: 'Red-dusted elephants in Tsavo, the great herds of the Mara and a coast where Swahili history meets the reef.',
    bestFor: ['Safari', 'Coast', 'Culture'],
    topDestinations: [
      { name: 'Maasai Mara', slug: 'maasai-mara', image: 'keMaraLion' }, { name: 'Amboseli', slug: 'amboseli', image: 'kenya' },
      { name: 'Samburu', slug: 'samburu', image: 'keSamburu' }, { name: 'Lamu', slug: 'lamu', image: 'keLamuDhow' }, { name: 'Diani', slug: 'diani', image: 'keDiani' },
      { name: 'Tsavo', slug: 'tsavo', image: 'keTsavo' }, { name: 'Laikipia and Mount Kenya', slug: 'laikipia', image: 'keLewa' },
      { name: 'Lake Naivasha', slug: 'naivasha', image: 'keNaivasha' }, { name: 'Nairobi', slug: 'nairobi', image: 'keNairobi' },
    ],
  },
  {
    slug: 'tanzania', name: 'Tanzania', kind: 'country', label: 'Tanzania', image: 'tzSerengetiLion', href: '/destinations/tanzania',
    line: 'The Serengeti’s great herds, the Ngorongoro Crater and Africa’s highest summit.',
    bestFor: ['Migration', 'Mountains', 'Safari'],
    topDestinations: [
      { name: 'Serengeti', slug: 'serengeti', image: 'serengetiGold' }, { name: 'Ngorongoro Crater', slug: 'ngorongoro', image: 'tzNgorongoro' },
      { name: 'Kilimanjaro', slug: 'kilimanjaro', image: 'mountains' }, { name: 'Tarangire', slug: 'tarangire', image: 'tzTarangire' },
    ],
  },
  {
    slug: 'zanzibar', name: 'Zanzibar', kind: 'featured-region', parent: 'tanzania', label: 'Zanzibar, Tanzania', image: 'zbJambianiDhow', href: '/destinations/zanzibar',
    line: 'Coral-stone lanes, dhows at dusk and lagoons the colour of sea glass.',
    bestFor: ['Beaches', 'Heritage', 'Food'],
    topDestinations: [
      { name: 'Stone Town', slug: 'stone-town', image: 'xpStoneTown' }, { name: 'East-coast lagoons', slug: 'east-coast', image: 'beaches' },
      { name: 'Mnemba waters', slug: 'mnemba', image: 'zanzibar' }, { name: 'Spice farms', slug: 'spice-farms', image: 'food' },
    ],
  },
  {
    slug: 'uganda', name: 'Uganda', kind: 'country', label: 'Uganda', image: 'uganda', href: '/destinations/uganda',
    line: 'Mountain gorillas in Bwindi, the source of the Nile and the mist-wrapped Rwenzori.',
    bestFor: ['Gorillas', 'Rivers', 'Trekking'],
    topDestinations: [
      { name: 'Bwindi Impenetrable National Park', slug: 'bwindi', image: 'ugBwindi' }, { name: 'Murchison Falls', slug: 'murchison-falls', image: 'ugMurchison' },
      { name: 'Queen Elizabeth National Park', slug: 'queen-elizabeth', image: 'ugQueenElizabeth' }, { name: 'Jinja', slug: 'jinja', image: 'ugNile' },
      { name: 'The Rwenzori', slug: 'rwenzori', image: 'xpRwenzori' },
    ],
  },
  {
    slug: 'rwanda', name: 'Rwanda', kind: 'country', label: 'Rwanda', image: 'rwanda', href: '/destinations/rwanda',
    line: 'Volcanoes and gorillas by morning, Kigali’s galleries and kitchens by night.',
    bestFor: ['Gorillas', 'City', 'Lakes'],
    topDestinations: [
      { name: 'Volcanoes National Park', slug: 'volcanoes', image: 'rwVolcanoes' }, { name: 'Kigali', slug: 'kigali', image: 'rwKigali' },
      { name: 'Lake Kivu', slug: 'lake-kivu', image: 'rwKivu' }, { name: 'Nyungwe', slug: 'nyungwe', image: 'rwNyungwe' },
    ],
  },
];
export const marketBySlug = (s: string) => markets.find((m) => m.slug === s);

/* ─────────────────────── Experience categories ─────────────────────── */
export type Category = { slug: string; name: string; line: string; image: ImageId };
export const categories: Category[] = [
  { slug: 'safari', name: 'Safari', line: 'Game drives with guides who read the land', image: 'safari' },
  { slug: 'wildlife', name: 'Wildlife', line: 'Elephants, gorillas, the great herds', image: 'wildlife' },
  { slug: 'adventure', name: 'Adventure', line: 'Trails, rivers and long days outside', image: 'adventure' },
  { slug: 'mountains', name: 'Mountains', line: 'Kilimanjaro, Mount Kenya, the Rwenzori', image: 'mountains' },
  { slug: 'beaches', name: 'Beaches & water', line: 'Reefs, dhows and quiet lagoons', image: 'beaches' },
  { slug: 'culture', name: 'Culture', line: 'Swahili towns, music, makers', image: 'xpCulture' },
  { slug: 'food', name: 'Food', line: 'Markets, spice farms, coastal kitchens', image: 'food' },
  { slug: 'wellness', name: 'Wellness', line: 'Slow mornings by the Indian Ocean', image: 'wellness' },
  { slug: 'gorillas', name: 'Gorillas & primates', line: 'Forest treks in Uganda and Rwanda', image: 'xpGorilla' },
  { slug: 'birding', name: 'Birdwatching', line: 'Lakes, swamps and montane forest', image: 'keNaivasha' },
  { slug: 'photography', name: 'Photography', line: 'Time, light and a vehicle of your own', image: 'keTsavo' },
  { slug: 'family', name: 'Family', line: 'Safaris and beaches planned for children', image: 'zebras' },
  { slug: 'multi-country', name: 'Two countries', line: 'Plains, forest and coast in one journey', image: 'mistyHills' },
  { slug: 'luxury', name: 'Luxury', line: 'Private conservancies and small camps', image: 'keLewa' },
  { slug: 'celebrations', name: 'Celebrations', line: 'Honeymoons, milestones, gatherings', image: 'celebrations' },
];
export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s);

/* ─────────────────────── Sample listings ───────────────────────
 * No partners are onboarded yet. Every listing below is demo content:
 * `isDemo: true`, labelled "Sample listing" in the UI, no price shown,
 * provider verification shown as "Pending verification".
 */
export type Listing = {
  id: string; isDemo: true; title: string; place: string; market: MarketSlug; category: string;
  duration: string; image: ImageId; provider: string; verification: 'pending';
};
export const listings: Listing[] = [
  { id: 'sample-mara-balloon', isDemo: true, title: 'Dawn balloon flight over the Mara', place: 'Maasai Mara, Kenya', market: 'kenya', category: 'safari', duration: 'Half day', image: 'xpBalloon', provider: 'Sample operator', verification: 'pending' },
  { id: 'sample-river-crossing', isDemo: true, title: 'River-crossing season in the northern Serengeti', place: 'Serengeti, Tanzania', market: 'tanzania', category: 'wildlife', duration: '5 days', image: 'tanzania', provider: 'Sample operator', verification: 'pending' },
  { id: 'sample-gorilla-trek', isDemo: true, title: 'A morning with a gorilla family', place: 'Bwindi, Uganda', market: 'uganda', category: 'wildlife', duration: '1 day', image: 'xpGorilla', provider: 'Sample guide', verification: 'pending' },
  { id: 'sample-kili-rongai', isDemo: true, title: 'Kilimanjaro by the quiet Rongai route', place: 'Kilimanjaro, Tanzania', market: 'tanzania', category: 'mountains', duration: '7 days', image: 'xpKiliCamp', provider: 'Sample operator', verification: 'pending' },
  { id: 'sample-dhow-sail', isDemo: true, title: 'Sunset sail on a traditional dhow', place: 'Zanzibar, Tanzania', market: 'zanzibar', category: 'beaches', duration: '3 hours', image: 'xpDhow', provider: 'Sample skipper', verification: 'pending' },
  { id: 'sample-stone-town', isDemo: true, title: 'Stone Town by its storytellers', place: 'Zanzibar, Tanzania', market: 'zanzibar', category: 'culture', duration: 'Half day', image: 'xpStoneTown', provider: 'Sample guide', verification: 'pending' },
  { id: 'sample-rwenzori', isDemo: true, title: 'Foothill walks in the Rwenzori', place: 'Rwenzori Mountains, Uganda', market: 'uganda', category: 'adventure', duration: '3 days', image: 'xpRwenzori', provider: 'Sample operator', verification: 'pending' },
];

/* ─────────────────────── Seasons (sourced) ───────────────────────
 * Each pick cites where the guidance came from. Seasons vary year to year.
 * Sources were retrieved Dec 2026 and need editorial review before launch.
 */
export type SeasonPick = { title: string; place: string; note: string; months: number[]; href: string; source: { label: string; url: string } };
const SRC = {
  migration: { label: 'serengeti.com — The Great Migration', url: 'https://www.serengeti.com/great-migration-africa.php' },
  gorilla: { label: 'bwindinationalparkuganda.com — Best time to visit Bwindi', url: 'https://www.bwindinationalparkuganda.com/best-time-visit-bwindi/' },
  kili: { label: 'dumaexplorer.com — Best time to climb Kilimanjaro', url: 'https://www.dumaexplorer.com/blog/best-time-climb-kilimanjaro-month-by-month' },
  zanzibar: { label: 'talithaserengetisafaris.com — Best time to visit Zanzibar', url: 'https://talithaserengetisafaris.com/best-time-to-visit-zanzibar/' },
};
export const seasonPicks: SeasonPick[] = [
  { title: 'Calving on the southern plains', place: 'Ndutu, Serengeti, Tanzania', note: 'Herds gather on the short-grass plains; February is usually the peak of calving.', months: [1, 2, 3], href: '/seasons', source: SRC.migration },
  { title: 'Herds in the Western Corridor', place: 'Serengeti, Tanzania', note: 'The migration moves west and faces the Grumeti River.', months: [5, 6, 7], href: '/seasons', source: SRC.migration },
  { title: 'Mara River crossings', place: 'Northern Serengeti and the Mara', note: 'Crossings usually run from July into October, timed by the rains.', months: [7, 8, 9, 10], href: '/seasons', source: SRC.migration },
  { title: 'The quiet north', place: 'Lobo, northern Serengeti', note: 'Herds turn south through little-visited country.', months: [10, 11], href: '/seasons', source: SRC.migration },
  { title: 'Return to the short grass', place: 'Southern Serengeti, Tanzania', note: 'The herds drift back south ahead of the calving months.', months: [12], href: '/seasons', source: SRC.migration },
  { title: 'Gorilla trekking, drier trails', place: 'Bwindi, Uganda · Volcanoes, Rwanda', note: 'The dry seasons make for firmer, easier forest trails.', months: [6, 7, 8, 9, 12, 1, 2], href: '/seasons', source: SRC.gorilla },
  { title: 'Kilimanjaro’s clearest windows', place: 'Kilimanjaro, Tanzania', note: 'January to early March is warmer and quieter; June to October is drier and colder.', months: [1, 2, 3, 6, 7, 8, 9, 10], href: '/seasons', source: SRC.kili },
  { title: 'Zanzibar’s long dry season', place: 'Zanzibar, Tanzania', note: 'Driest and least humid months, with calmer seas for sailing.', months: [6, 7, 8, 9, 10], href: '/seasons', source: SRC.zanzibar },
  { title: 'Zanzibar’s short dry season', place: 'Zanzibar, Tanzania', note: 'Hot, bright and settled between the rains.', months: [12, 1, 2], href: '/seasons', source: SRC.zanzibar },
  { title: 'Green season, fewer vehicles', place: 'Across the region', note: 'Long rains bring lush landscapes and quieter parks; some camps close.', months: [4, 5, 11], href: '/seasons', source: SRC.gorilla },
];
export const picksForMonth = (m: number) => seasonPicks.filter((p) => p.months.includes(m)).slice(0, 4);
export const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ─────────────────────── Stories (drafts) ─────────────────────── */
export type Story = { slug: string; title: string; dek: string; kicker: string; image: ImageId; status: 'draft' | 'published' };
export const stories: Story[] = [
  { slug: 'reading-the-great-migration', status: 'published', kicker: 'Field guide', image: 'storyMigration', title: 'Reading the Great Migration, month by month', dek: 'Where the herds tend to be, why the rains decide everything, and how to plan without chasing.' },
  { slug: 'the-case-for-slow-safari', status: 'published', kicker: 'Essay', image: 'storySlow', title: 'The case for the slow safari', dek: 'Fewer parks, longer stays, more time with one guide. What changes when you stop counting animals.' },
  { slug: 'northern-tanzania-highlands', status: 'published', kicker: 'Journey', image: 'storyHighlands', title: 'Above the crater rim', dek: 'Cool mornings, farm lunches and the long view across Tanzania’s northern highlands.' },
];

/* ─────────────────────── Celebrations ─────────────────────── */
export const occasions = ['Honeymoons', 'Weddings', 'Anniversaries', 'Birthdays', 'Family milestones', 'Retreats', 'Private events'];

/* ─────────────────────── Journey route (sample) ─────────────────────── */
export const sampleRoute = [
  { name: 'Kigali', market: 'Rwanda' },
  { name: 'Bwindi', market: 'Uganda' },
  { name: 'Maasai Mara', market: 'Kenya' },
  { name: 'Serengeti', market: 'Tanzania' },
  { name: 'Stone Town', market: 'Zanzibar, Tanzania' },
];

/* ─────────────────────── Navigation ─────────────────────── */
export const primaryNav = [
  { label: 'Destinations', href: '/destinations', mega: 'destinations' as const },
  { label: 'Experiences', href: '/experiences', mega: 'experiences' as const },
  { label: 'Journeys', href: '/journeys' },
  { label: 'Stories', href: '/stories' },
  { label: 'Local Experts', href: '/experts' },
];
