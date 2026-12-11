/**
 * Copy for the experience category pages. Places and facts follow the sourced
 * destination guides (lib/guides/places.ts). Trips listed on each page are live
 * trips from verified partners, never samples.
 */
export type ExperienceGuide = {
  slug: string; title: string; lede: string; body: string[];
  places: [key: string, why: string][];
  know: [string, string][];
  productType?: string;
};

export const experienceGuides: ExperienceGuide[] = [
  {
    slug: 'safari', title: 'Safari, *done well*', productType: 'safari',
    lede: 'Game drives, walks and nights under canvas with guides who read the land. The classic East African journey, planned around the season and the pace you want.',
    body: [
      'A safari is less about ticking off animals than about time in wild country with a guide who knows it. The best trips stay several nights in each area, start early and go slowly.',
      'Kenya and Tanzania share the great plains of the Maasai Mara and the Serengeti. Uganda and Rwanda add forest, rivers and primates. Many travellers combine two countries in one journey.',
    ],
    places: [
      ['kenya/maasai-mara', 'Big cats all year, river crossings usually July to October, and quieter conservancies around the reserve.'],
      ['tanzania/serengeti', 'The heart of the migration, with calving in the south early in the year.'],
      ['tanzania/ngorongoro', 'A volcanic crater with wildlife on its floor all year.'],
      ['kenya/samburu', 'Dry northern country with species you will not see further south.'],
      ['uganda/queen-elizabeth', 'Boat trips on the Kazinga Channel and tree-climbing lions in Ishasha.'],
    ],
    know: [
      ['Choose the season, then the place', 'Where the herds are depends on the rains. Our seasons page shows each month across the region.'],
      ['Stay longer in fewer places', 'Three nights in one area beats one night in three. You see more and drive less.'],
      ['Ask about vehicle numbers', 'Conservancies and private areas limit vehicles at sightings. It changes the experience.'],
      ['Park fees are separate', 'Partners can show park fees on their own line. They fund conservation and carry no commission.'],
    ],
  },
  {
    slug: 'wildlife', title: 'Wildlife, *up close and wild*',
    lede: 'Gorillas in the forest, elephants on the plains, chimpanzees in the canopy and turtles on the reef. Encounters on the animals’ terms.',
    body: [
      'East Africa holds some of the world’s great wildlife experiences in a small area: mountain gorillas in Uganda and Rwanda, chimpanzees in Nyungwe, the elephant herds of Amboseli and Tarangire, and rhino in the conservancies of Laikipia.',
      'Every trip we list follows our wildlife standards: no riding, handling, baiting or animal shows, and park rules on distance and behaviour always come first.',
    ],
    places: [
      ['uganda/bwindi', 'An hour with a habituated mountain gorilla family.'],
      ['rwanda/volcanoes', 'Gorillas and golden monkeys on the slopes of the Virungas.'],
      ['rwanda/nyungwe', 'Chimpanzee trekking and a canopy walkway in old rainforest.'],
      ['kenya/amboseli', 'Elephant families with Kilimanjaro on the horizon.'],
      ['kenya/laikipia', 'Rhino conservancies, on foot and on horseback.'],
      ['zanzibar/mnemba', 'Turtles and dolphins in clear water off Zanzibar.'],
    ],
    know: [
      ['Gorilla permits sell out', 'Permits are limited each day and are needed for every trek. Book them early, through your partner.'],
      ['Follow the rules on distance', 'Primate treks have rules on distance, group size and time with the animals. Do not trek if you are unwell.'],
      ['Sightings are never guaranteed', 'Wild animals move. A good guide improves your chances, but nobody can promise a sighting.'],
    ],
  },
  {
    slug: 'adventure', title: 'Adventure, *outside all day*',
    lede: 'White water on the Nile, long walks along lake shores, cycling through tea hills and wind on the Zanzibar lagoons.',
    body: [
      'Beyond the game drive, East Africa is a place to move: rafting where the Nile leaves Lake Victoria, walking the Congo Nile Trail above Lake Kivu, horse-riding among wildlife in Laikipia, and kitesurfing on Zanzibar’s east coast.',
      'Partners who run adventure trips must list the fitness and experience needed, and what safety equipment is provided.',
    ],
    places: [
      ['uganda/jinja', 'White-water rafting and sunset cruises at the source of the Nile.'],
      ['rwanda/lake-kivu', 'The Congo Nile Trail on foot or by bike, and island boat trips.'],
      ['kenya/laikipia', 'Walking and horse-riding safaris in rhino country.'],
      ['kenya/naivasha', 'Cycling and walking in Hell’s Gate National Park.'],
      ['zanzibar/east-coast', 'Kitesurfing on the lagoons when the trade winds blow.'],
    ],
    know: [
      ['Be honest about fitness', 'Tell your partner your experience and any health conditions. They will match the trip to you.'],
      ['Check your insurance', 'Make sure your travel insurance covers the activity, such as rafting, riding or altitude.'],
      ['Listen to the briefing', 'Follow your guide’s safety instructions every time, even if you have done it before.'],
    ],
  },
  {
    slug: 'mountains', title: 'Mountains, *one step at a time*',
    lede: 'Kilimanjaro, the highest mountain in Africa. The glaciers and rare plants of the Rwenzori. Volcanoes on the Rwandan border.',
    body: [
      'Kilimanjaro, at 5,895m, needs no technical climbing, but altitude makes it serious. Climbs must be made with a licensed guide and most take six to nine days. In Uganda, the Rwenzori, the Mountains of the Moon, offer longer, wetter and wilder routes, with foothill walks for those who want a taste.',
      'Climbs listed on the site must show the route, the number of days, the crew and what is included, so you can compare them properly.',
    ],
    places: [
      ['tanzania/kilimanjaro', 'Farmland to glaciers by several routes, most over six to nine days.'],
      ['uganda/rwenzori', 'The Mountains of the Moon: foothill walks or the central circuit.'],
      ['rwanda/volcanoes', 'Day hikes on the Virunga volcanoes, including Mount Bisoke.'],
      ['kenya/laikipia', 'Mount Kenya rising above the plateau.'],
    ],
    know: [
      ['More days, better chances', 'Longer routes give your body time to adjust to altitude and improve your chance of reaching the top.'],
      ['Know the signs of altitude sickness', 'Headache, nausea and breathlessness at rest mean slowing down or going down. Your guide decides.'],
      ['Ask how the crew is treated', 'Porters and cooks make a climb possible. Ask about their pay, loads and equipment.'],
    ],
  },
  {
    slug: 'beaches', title: 'Beaches & *water*',
    lede: 'Coral reefs, dhows at dusk, lagoons that empty at low tide and towns that have traded across the Indian Ocean for centuries.',
    body: [
      'The coast is where many East African journeys end: Diani’s white sand south of Mombasa, the car-free Swahili town of Lamu, and the beaches, reefs and spice farms of Zanzibar.',
      'Choose your boat operators carefully. Partners who run marine trips must show what safety equipment they carry and how they keep their distance from turtles and dolphins.',
    ],
    places: [
      ['zanzibar/east-coast', 'Tide-watching, kitesurfing and Jozani forest.'],
      ['zanzibar/mnemba', 'Snorkelling and diving in clear water.'],
      ['kenya/diani', 'White sand, warm water and a marine park offshore.'],
      ['kenya/lamu', 'Dhow sailing from a Swahili town with no cars.'],
      ['zanzibar/stone-town', 'Lanes, carved doors and Forodhani Gardens at dusk.'],
    ],
    know: [
      ['Tides shape the day', 'On Zanzibar’s east coast the sea goes far out at low tide. Check the tide times before you plan a swim.'],
      ['Touch nothing on the reef', 'Do not stand on coral, feed fish or take shells. Use reef-safe sun cream.'],
      ['Dress for town', 'Cover shoulders and knees away from the beach, especially in Stone Town and Lamu.'],
    ],
  },
  {
    slug: 'culture', title: 'Culture, *with the people who live it*',
    lede: 'Swahili towns, markets, music and makers. Visits arranged with communities, never staged for them.',
    body: [
      'Some of the most memorable days are spent with people rather than wildlife: walking the lanes of Stone Town or Lamu with a local guide, visiting Maasai- or Samburu-led projects, or spending a day in Kigali’s markets and studios.',
      'Cultural visits on the site must be arranged with the community and pay them fairly. Always ask before you take a photograph.',
    ],
    places: [
      ['zanzibar/stone-town', 'A thousand years of trade, told on a walking tour.'],
      ['kenya/lamu', 'A Swahili town where donkeys and dhows still carry the load.'],
      ['rwanda/kigali', 'The Genocide Memorial, markets, art and food.'],
      ['kenya/maasai-mara', 'Maasai-led visits and conservancies on community land.'],
      ['kenya/samburu', 'Samburu culture in the dry north.'],
    ],
    know: [
      ['Ask, then photograph', 'Ask before photographing anyone, and accept “no”. Never photograph children without a parent’s permission.'],
      ['Visit memorials with care', 'At the Kigali Genocide Memorial and the Stone Town slave market memorial, take time and be respectful.'],
      ['Buy from makers', 'Buying directly from artisans and co-operatives means more of the money reaches them.'],
    ],
  },
  {
    slug: 'food', title: 'Food, *from market to table*',
    lede: 'Spice farms, coastal kitchens, coffee and tea from the hills, and long lunches on highland farms.',
    body: [
      'East African food is shaped by trade and land: Swahili cooking with coconut, tamarind and spice on the coast, coffee and tea from the highlands of Tanzania, Kenya and Rwanda, and fish from the great lakes.',
      'Spice tours and cooking lessons on Zanzibar are a good place to start. In the highlands, many farm lodges cook with what they grow.',
    ],
    places: [
      ['zanzibar/spice-farms', 'Tasting tours and cooking lessons on the island that smells of cloves.'],
      ['zanzibar/stone-town', 'Street food at Forodhani Gardens as the sun goes down.'],
      ['rwanda/kigali', 'Markets, cafés and a growing food scene.'],
      ['tanzania/ngorongoro', 'Farm lunches in the highlands around the crater.'],
    ],
    know: [
      ['Drink bottled or treated water', 'Use sealed or treated water, and ask your partner where tap water is safe to drink.'],
      ['Tell your partner about diets', 'Allergies and dietary needs can be catered for with notice, even in remote camps.'],
      ['Respect Ramadan on the coast', 'During Ramadan, avoid eating and drinking in public during the day in Zanzibar and Lamu.'],
    ],
  },
  {
    slug: 'wellness', title: 'Wellness, *at an easy pace*',
    lede: 'Slow mornings by the Indian Ocean, lake shores, forest walks and days with nothing planned.',
    body: [
      'Rest is part of a good journey. After the early starts of a safari or a climb, a few days by the sea or a lake let everything you have seen settle.',
      'Look for small places that support their community, and give yourself at least three nights so the pace can really slow down.',
    ],
    places: [
      ['kenya/diani', 'Long beaches and warm water south of Mombasa.'],
      ['kenya/lamu', 'Shela beach and a town without cars.'],
      ['zanzibar/east-coast', 'Lagoons and quiet villages.'],
      ['rwanda/lake-kivu', 'Blue water and terraced hills.'],
      ['kenya/naivasha', 'A Rift Valley lake at walking pace.'],
    ],
    know: [
      ['End with rest', 'Put the quiet days at the end of the trip, after the early starts, not between them.'],
      ['Stay three nights or more', 'It takes a day to arrive properly. Longer stays are more restful.'],
      ['Check the season', 'The coast can be wet in the long rains. Our seasons page shows the months.'],
    ],
  },
];

export const experienceBySlug = (s: string) => experienceGuides.find((g) => g.slug === s);
