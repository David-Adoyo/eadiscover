import type { ImageId } from '@/lib/images.generated';

/**
 * Kenya country guide. Every factual claim carries a source; practical rules
 * (entry, insurance, health, safety) link to the official page and show the
 * date we last checked it. Re-check all of these before launch and whenever
 * FCDO updates its advice.
 */
export const CHECKED = '10 December 2026';

export const sources = {
  eta: { label: 'Kenya Electronic Travel Authorisation — official portal', url: 'https://www.etakenya.go.ke/' },
  fcdoEntry: { label: 'GOV.UK — Kenya entry requirements', url: 'https://www.gov.uk/foreign-travel-advice/kenya/entry-requirements' },
  fcdoWarnings: { label: 'GOV.UK — Kenya warnings and insurance', url: 'https://www.gov.uk/foreign-travel-advice/kenya' },
  fcdoHealth: { label: 'GOV.UK — Kenya health', url: 'https://www.gov.uk/foreign-travel-advice/kenya/health' },
  travelHealthPro: { label: 'TravelHealthPro — Kenya', url: 'https://travelhealthpro.org.uk/country/117/kenya' },
  insurance: { label: 'eCitizen — Kenya travel health insurance', url: 'https://insurance.ecitizen.go.ke/dashboard' },
  kmd: { label: 'Kenya Meteorological Department — seasonal forecasts', url: 'https://meteo.go.ke/our-products/seasonal-forecast/' },
  migration: { label: 'serengeti.com — The Great Migration', url: 'https://www.serengeti.com/great-migration-africa.php' },
  unescoLamu: { label: 'UNESCO — Lamu Old Town', url: 'https://whc.unesco.org/en/list/1055/' },
  unescoKenya: { label: 'UNESCO — Kenya’s World Heritage properties', url: 'https://whc.unesco.org/en/statesparties/ke/' },
  maraConservancies: { label: 'maasaimara.com — Reserve or conservancy?', url: 'https://www.maasaimara.com/useful-info/reserve-vs-conservancies' },
} as const;
export type SourceKey = keyof typeof sources;

export const facts: { label: string; value: string }[] = [
  { label: 'Capital', value: 'Nairobi' },
  { label: 'Languages', value: 'Swahili, English' },
  { label: 'Currency', value: 'Kenyan shilling (KES)' },
  { label: 'Time', value: 'EAT, UTC+3' },
  { label: 'Main airport', value: 'Nairobi (NBO)' },
];

export type Region = 'savannah' | 'highlands' | 'coast';
export const regions: { id: Region; name: string; line: string }[] = [
  { id: 'savannah', name: 'The southern savannah', line: 'Grassland, elephants and the big cats, from the Tanzanian border to the edge of Nairobi.' },
  { id: 'highlands', name: 'Highlands and the north', line: 'Cool plateaus, Rift Valley lakes and dry country with species found nowhere further south.' },
  { id: 'coast', name: 'The Swahili coast', line: 'Coral beaches, dhows and centuries-old trading towns on the Indian Ocean.' },
];

export type Place = { slug: string; name: string; region: Region; image: ImageId; line: string; note?: string; source?: SourceKey; position?: string };
export const places: Place[] = [
  { slug: 'maasai-mara', name: 'Maasai Mara', region: 'savannah', image: 'keMaraLion', position: '50% 40%', line: 'Open grassland on the Tanzanian border. River crossings usually draw the herds from July into October, and the reserve is ringed by Maasai-owned conservancies.', source: 'migration' },
  { slug: 'amboseli', name: 'Amboseli', region: 'savannah', image: 'kenya', line: 'Swamps and springs below Kilimanjaro keep elephants on the plain, and on clear mornings the mountain fills the southern sky.' },
  { slug: 'tsavo', name: 'Tsavo', region: 'savannah', image: 'keTsavo', line: 'A vast two-part wilderness of red earth, lava flows and baobabs, where you can drive for an hour and see no one else.' },
  { slug: 'nairobi', name: 'Nairobi', region: 'savannah', image: 'keNairobi', position: '60% 50%', line: 'A national park on the city’s edge, with giraffes and rhinos grazing in front of the skyline. An easy first or last afternoon.' },
  { slug: 'laikipia', name: 'Laikipia and Mount Kenya', region: 'highlands', image: 'keLewa', line: 'A high plateau of private and community conservancies on the shoulder of Mount Kenya, known for rhino protection, walking safaris and riding.' },
  { slug: 'samburu', name: 'Samburu', region: 'highlands', image: 'keSamburu', position: '60% 50%', line: 'Dry northern country along the Ewaso Ng’iro river, home to Grévy’s zebra, reticulated giraffe and the long-necked gerenuk.' },
  { slug: 'naivasha', name: 'Lake Naivasha', region: 'highlands', image: 'keNaivasha', line: 'A freshwater Rift Valley lake for slow boat trips among hippos and pelicans, and guided walks among grazing giraffe and zebra.' },
  { slug: 'diani', name: 'Diani', region: 'coast', image: 'keDiani', line: 'A long white-sand beach south of Mombasa, backed by palms and fringed by reef. A gentle place to end a safari.' },
  { slug: 'lamu', name: 'Lamu', region: 'coast', image: 'keLamuDhow', line: 'A Swahili town whose lanes are too narrow for cars, listed by UNESCO, where dhows still work the channel.', note: 'UK advice is against all travel to mainland Lamu County. Lamu and Manda islands are excluded from that advice — check the latest before you book.', source: 'fcdoWarnings' },
];

export type MonthKind = 'dry' | 'long' | 'short';
export const kindLabel: Record<MonthKind, string> = { dry: 'Dry season', long: 'Long rains', short: 'Short rains' };
export const months: { m: string; short: string; kind: MonthKind; note: string; migration?: boolean }[] = [
  { m: 'January', short: 'Jan', kind: 'dry', note: 'Warm, dry and bright across most of the country. A popular month for safari and the coast alike.' },
  { m: 'February', short: 'Feb', kind: 'dry', note: 'The hottest, driest stretch before the rains. Animals stay close to water, which makes them easier to find.' },
  { m: 'March', short: 'Mar', kind: 'long', note: 'The long rains usually begin. Landscapes turn green and the parks grow quieter.' },
  { m: 'April', short: 'Apr', kind: 'long', note: 'The heart of the long rains. Some camps close; those that stay open are calm and often better value.' },
  { m: 'May', short: 'May', kind: 'long', note: 'The long rains ease towards the end of the month. Lush, uncrowded, with the odd muddy track.' },
  { m: 'June', short: 'Jun', kind: 'dry', note: 'The cool dry season begins. Clear mornings, chilly evenings in the highlands, thinning grass.' },
  { m: 'July', short: 'Jul', kind: 'dry', migration: true, note: 'Dry and cool. The herds usually reach the Mara, and the first river crossings often begin.' },
  { m: 'August', short: 'Aug', kind: 'dry', migration: true, note: 'Peak safari season in the Mara, with crossings when the herds choose. Book well ahead.' },
  { m: 'September', short: 'Sep', kind: 'dry', migration: true, note: 'Still dry and still busy in the Mara. A good month for the north and Laikipia too.' },
  { m: 'October', short: 'Oct', kind: 'short', migration: true, note: 'The short rains usually begin. Crossings can continue into the month before the herds turn south.' },
  { m: 'November', short: 'Nov', kind: 'short', note: 'Short, often afternoon showers. Fresh grass, newborn animals and fewer visitors.' },
  { m: 'December', short: 'Dec', kind: 'short', note: 'The short rains end in most parts during the month, and the festive season fills the coast.' },
];

export type Practical = { title: string; body: string; source: SourceKey; urgent?: boolean };
export const practicals: Practical[] = [
  { title: 'Electronic Travel Authorisation', body: 'Most visitors must apply online for an eTA before travelling, including children. The Kenyan authorities recommend applying at least two weeks before departure. Use the official portal, not a third-party site.', source: 'eta' },
  { title: 'Kenyan travel health insurance', body: 'From 5 October 2026, most visitors staying under 12 months must also hold travel health insurance provided by the Kenyan government, bought through eCitizen. It lasts 90 days, covers multiple entries, and does not replace your own travel insurance.', source: 'fcdoEntry', urgent: true },
  { title: 'Vaccines and malaria', body: 'You need a yellow fever certificate if you arrive from a country with a risk of transmission. Check vaccine and malaria advice with a travel clinic at least eight weeks before you go.', source: 'travelHealthPro' },
  { title: 'Health updates', body: 'Kenya confirmed an imported case of Ebola in October 2026 and has screening in place at borders. Follow the latest advice from the Kenyan Ministry of Health and your own government.', source: 'fcdoHealth' },
  { title: 'Where not to go', body: 'The UK advises against travel to areas near the Somali border and parts of the northern coast, including mainland Lamu County. The main safari parks and the southern coast are outside those areas. Advice changes, so read it before you book.', source: 'fcdoWarnings' },
];

export const faqs: { q: string; a: string; source?: SourceKey }[] = [
  { q: 'Do I need a visa for Kenya?', a: 'Most visitors need an Electronic Travel Authorisation (eTA), applied for online before travel. The Kenyan authorities recommend applying at least two weeks ahead. A few nationalities are exempt, so check the official eTA portal for your passport.', source: 'eta' },
  { q: 'Is Kenyan travel health insurance compulsory?', a: 'Yes, for most visitors since 5 October 2026. It is bought through Kenya’s eCitizen insurance portal, lasts 90 days and covers multiple entries. Citizens of East African Community states and Kenyan residents are exempt. Foreign policies are not accepted in its place, but you should still have your own travel insurance.', source: 'fcdoEntry' },
  { q: 'When is the best time to visit Kenya?', a: 'For classic safari, the dry seasons from June to October and from January to February. The Mara’s river crossings usually happen between July and October. The long rains (roughly March to May) and the short rains (roughly October to December) bring green landscapes, fewer people and lower prices. Seasons vary from year to year.', source: 'kmd' },
  { q: 'Do I need vaccinations for Kenya?', a: 'You need a yellow fever certificate if you are arriving from a country with a risk of yellow fever transmission. For everything else, including malaria tablets, speak to a travel clinic at least eight weeks before you go.', source: 'travelHealthPro' },
  { q: 'Is it safe to visit Lamu?', a: 'UK advice is against all travel to mainland Lamu County, but Lamu Island and Manda Island are excluded from that advice. Check your government’s current advice before booking, and make sure your travel insurance covers your route.', source: 'fcdoWarnings' },
  { q: 'Can I combine Kenya with Tanzania or Zanzibar?', a: 'Yes, and it’s a natural pairing. The Maasai Mara and Tanzania’s Serengeti are one ecosystem, and Amboseli looks across at Kilimanjaro. Each country has its own entry rules, so check both.' },
  { q: 'Can I book a Kenya trip on East Africa Discover?', a: 'Not online yet. For now, tell us what you have in mind and a person will reply by email with ideas for the route, the season and where to stay. Nothing is booked until you decide.' },
];
