import type { ImageId } from '@/lib/images.generated';

/**
 * Journey ideas: editorial routes across our destination guides. They are shapes to plan from,
 * not packages: no prices, and lengths are marked as estimates. Seasons follow the sourced
 * guides (lib/guides) and vary year to year.
 */
export type JourneyStop = { place: string; stay: string; why: string };
export type Journey = {
  slug: string; title: string; countries: string; markets: string[]; image: ImageId; position?: string;
  length: string; best: string; summary: string; interests: string[];
  stops: JourneyStop[]; know: string[];
};

export const journeys: Journey[] = [
  {
    slug: 'migration', title: 'The migration, *Mara to Serengeti*', countries: 'Kenya & Tanzania', markets: ['kenya', 'tanzania'], image: 'tanzania', position: '50% 60%',
    length: 'Usually 8–10 days', best: 'River crossings usually July to October',
    summary: 'Follow the herds across one ecosystem and two countries: the Maasai Mara’s conservancies, then the northern Serengeti where the Mara River crossings happen most years.',
    interests: ['Safari', 'Wildlife'],
    stops: [
      { place: 'kenya/nairobi', stay: '1 night', why: 'Arrive, rest, and see giraffe against the skyline in Nairobi National Park.' },
      { place: 'kenya/maasai-mara', stay: '3–4 nights', why: 'A conservancy camp, where vehicle numbers at sightings are limited.' },
      { place: 'tanzania/serengeti', stay: '3 nights', why: 'The northern Serengeti, close to the crossing points when the herds are there.' },
    ],
    know: [
      'Moving between Kenya and Tanzania means a border crossing. Your partner plans the connection and the paperwork.',
      'Herds follow the rain, not the calendar. A partner who watches the season closely matters more than the exact dates.',
      'Earlier in the year, calving in the southern Serengeti (around January to March) is a quieter alternative.',
    ],
  },
  {
    slug: 'rwanda-gorillas', title: 'Gorillas & *Rwanda’s hills*', countries: 'Rwanda', markets: ['rwanda'], image: 'rwVolcanoes',
    length: 'Usually 6–9 days', best: 'Year-round; trails are firmer in the drier months',
    summary: 'A short, rich journey: Kigali’s memorial and markets, a gorilla trek in Volcanoes National Park, then quiet days on Lake Kivu, with chimpanzees in Nyungwe if you have time.',
    interests: ['Wildlife', 'Culture'],
    stops: [
      { place: 'rwanda/kigali', stay: '1–2 nights', why: 'The Kigali Genocide Memorial, the city’s markets, cafés and studios.' },
      { place: 'rwanda/volcanoes', stay: '2–3 nights', why: 'A gorilla trek, and golden monkeys or a hike on the volcanoes.' },
      { place: 'rwanda/lake-kivu', stay: '2 nights', why: 'Boat trips to the islands and the Congo Nile Trail.' },
      { place: 'rwanda/nyungwe', stay: '2 nights (optional)', why: 'Chimpanzee trekking and the canopy walkway in old rainforest.' },
    ],
    know: [
      'Gorilla permits are limited each day and must be booked in advance. Ask your partner to secure them first.',
      'Treks can take one hour or several. Your guide matches the group to your fitness.',
      'Do not trek if you are unwell: gorillas can catch human illnesses.',
    ],
  },
  {
    slug: 'uganda', title: 'Uganda: *gorillas, the Nile and lions in trees*', countries: 'Uganda', markets: ['uganda'], image: 'ugMurchison',
    length: 'Usually 10–14 days', best: 'Drier months for trekking; the parks are good year-round',
    summary: 'A long loop through Uganda’s variety: rafting at the source of the Nile, the falls at Murchison, boat trips and tree-climbing lions in Queen Elizabeth, and gorillas in Bwindi.',
    interests: ['Wildlife', 'Adventure', 'Safari'],
    stops: [
      { place: 'uganda/jinja', stay: '2 nights', why: 'White water or a quiet cruise where the Nile leaves Lake Victoria.' },
      { place: 'uganda/murchison-falls', stay: '2–3 nights', why: 'The Nile forced through a narrow gorge, and game drives on the delta.' },
      { place: 'uganda/queen-elizabeth', stay: '2–3 nights', why: 'The Kazinga Channel by boat and the lions of Ishasha.' },
      { place: 'uganda/bwindi', stay: '2–3 nights', why: 'An hour with a habituated mountain gorilla family.' },
    ],
    know: [
      'Distances are long and roads slow. Many travellers save a day with a domestic flight; your partner can compare.',
      'Gorilla permits sell out in busy months. Secure them before the rest of the route.',
      'Rafting grades vary by section. Tell your partner your experience honestly.',
    ],
  },
  {
    slug: 'kilimanjaro', title: 'Kilimanjaro, *then Zanzibar*', countries: 'Tanzania & Zanzibar', markets: ['tanzania', 'zanzibar'], image: 'mountains',
    length: 'Usually 11–14 days', best: 'Clearest January to March and June to October',
    summary: 'Climb Africa’s highest mountain on a route long enough to adjust to the altitude, then recover by the Indian Ocean in Stone Town and on Zanzibar’s east coast.',
    interests: ['Mountains', 'Beaches & water'],
    stops: [
      { place: 'tanzania/kilimanjaro', stay: '7–9 days', why: 'A licensed guide and crew, on a route chosen for the number of days you have.' },
      { place: 'zanzibar/stone-town', stay: '2 nights', why: 'Lanes, carved doors and Forodhani Gardens at dusk.' },
      { place: 'zanzibar/east-coast', stay: '3 nights', why: 'Lagoons and tides, and nothing to climb.' },
    ],
    know: [
      'More days on the mountain improves your chance of reaching the top. Choose the days first, then the route.',
      'Ask how the crew are paid and equipped. Porters make the climb possible.',
      'Check that your travel insurance covers trekking at high altitude.',
    ],
  },
  {
    slug: 'northern-tanzania', title: 'Northern Tanzania, *crater to coast*', countries: 'Tanzania & Zanzibar', markets: ['tanzania', 'zanzibar'], image: 'tzNgorongoro',
    length: 'Usually 10–12 days', best: 'June to October for dry-season game; calving in the southern Serengeti early in the year',
    summary: 'The classic northern circuit: Tarangire’s elephants, the Ngorongoro Crater, the Serengeti’s plains, then a few days on Zanzibar.',
    interests: ['Safari', 'Wildlife', 'Beaches & water'],
    stops: [
      { place: 'tanzania/tarangire', stay: '2 nights', why: 'Baobabs and large elephant herds, especially in the dry season.' },
      { place: 'tanzania/ngorongoro', stay: '2 nights', why: 'A day on the crater floor, and cool highland nights on the rim.' },
      { place: 'tanzania/serengeti', stay: '3–4 nights', why: 'The plains and kopjes, placed by season to follow the herds.' },
      { place: 'zanzibar/stone-town', stay: '2–3 nights', why: 'Fly to the coast to end the trip slowly.' },
    ],
    know: [
      'Where you stay in the Serengeti should change with the season. A good partner moves you with the herds.',
      'Crater-floor visits follow rules set by the conservation authority. Your partner plans the day around them; early starts are quieter.',
      'Park fees are paid per day and per person. Partners can show them on their own line.',
    ],
  },
  {
    slug: 'kenya-safari-coast', title: 'Kenya, *safari and sea*', countries: 'Kenya', markets: ['kenya'], image: 'keTsavo',
    length: 'Usually 9–12 days', best: 'June to October and January to February are driest',
    summary: 'Elephants beneath Kilimanjaro in Amboseli, red-dusted herds in Tsavo, then the coast: Diani’s reef and white sand, or Lamu’s dhows and car-free lanes.',
    interests: ['Safari', 'Beaches & water', 'Culture'],
    stops: [
      { place: 'kenya/amboseli', stay: '2–3 nights', why: 'Elephant families with the mountain on the horizon.' },
      { place: 'kenya/tsavo', stay: '2–3 nights', why: 'Big, quiet country and its red-dusted elephants.' },
      { place: 'kenya/diani', stay: '3–4 nights', why: 'A long white beach and a marine park offshore.' },
      { place: 'kenya/lamu', stay: '2–3 nights (alternative)', why: 'A Swahili town where dhows still carry the load. Check the latest travel advice first.' },
    ],
    know: [
      'Tsavo to the coast is a road or rail journey; your partner will suggest the easiest connection.',
      'Check official travel advice for Lamu County before you book that part of the trip.',
      'The coast is hot and humid in the long rains. Our seasons page shows each month.',
    ],
  },
];

export const journeyBySlug = (s: string | undefined) => journeys.find((j) => j.slug === s);
