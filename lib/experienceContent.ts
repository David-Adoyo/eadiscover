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
  {
    slug: 'gorillas', title: 'Gorillas & *primates*',
    lede: 'An hour with a mountain gorilla family in the forests of Uganda and Rwanda, and chimpanzees, golden monkeys and colobus in the forests around them.',
    body: [
      'Mountain gorillas live only in the volcanic forests where Uganda, Rwanda and the Democratic Republic of the Congo meet. Treks visit habituated families with rangers and trackers, and each group stays with the gorillas for about an hour.',
      'Uganda’s Bwindi and Rwanda’s Volcanoes National Park are the main bases. Many travellers add chimpanzee tracking or a lake stay so the long drive or flight is worth more than one day.',
    ],
    places: [
      ['uganda/bwindi', 'Dense, steep forest with many habituated families, trekked from four areas of the park.'],
      ['rwanda/volcanoes', 'Bamboo and volcano slopes about three hours from Kigali, and golden monkeys too.'],
      ['rwanda/nyungwe', 'Montane rainforest with chimpanzees and large troops of colobus.'],
      ['uganda/queen-elizabeth', 'Chimpanzees in the Kyambura Gorge, easily combined with Bwindi.'],
    ],
    know: [
      ['Permits are limited', 'Each family can be visited by a small group once a day, so permits sell out. Book them months ahead through your partner.'],
      ['Minimum age is 15', 'Both countries set it for gorilla treks. Younger children can do other forest walks.'],
      ['Fitness matters', 'Treks can take from one to several hours on steep, muddy ground. Porters can be hired locally.'],
      ['Stay home if you are unwell', 'Gorillas can catch human illnesses. Rangers may turn away anyone with a cold.'],
    ],
  },
  {
    slug: 'birding', title: 'Birdwatching, *by lake and forest*',
    lede: 'Rift Valley lakes, papyrus swamps and montane forest: East Africa is one of the richest regions for birds in the world, with guides who can name them by call.',
    body: [
      'Birding here rewards slow days with a specialist guide. Lakes and wetlands hold waterbirds and raptors; forests hold the shy species that need patience and a good ear.',
      'Uganda is especially strong for birders, from the swamps where shoebills live to the forests of the Albertine Rift. Kenya and Tanzania add savannah species on almost every game drive.',
    ],
    places: [
      ['uganda/queen-elizabeth', 'The Kazinga Channel boat trip passes huge numbers of waterbirds at close range.'],
      ['kenya/naivasha', 'A freshwater lake with fish eagles and papyrus edges, an easy drive from Nairobi.'],
      ['uganda/bwindi', 'Albertine Rift forest species that occur in few other places.'],
      ['rwanda/nyungwe', 'Canopy walk and forest trails for montane species.'],
    ],
    know: [
      ['Ask for a birding guide', 'A general safari guide may not stop for birds. Say what you want to see before you book.'],
      ['Wet months can be best', 'Many migrant species arrive in the rains, roughly November to April, when landscapes are green.'],
      ['Bring your own optics', 'Good binoculars matter most. Ask whether the partner provides a spotting scope.'],
    ],
  },
  {
    slug: 'photography', title: 'Photography, *in the best light*',
    lede: 'Safaris built around light rather than timetables: early starts, long sightings, and vehicles set up for cameras.',
    body: [
      'Good wildlife photographs come from time and position. A private vehicle lets you wait at a sighting for the light or the moment instead of moving on with a group.',
      'Open conservancies around the Maasai Mara and in Laikipia allow off-road driving and night drives in some areas, which national reserves do not.',
    ],
    places: [
      ['kenya/amboseli', 'Elephant herds with Kilimanjaro behind them when the clouds clear, usually early morning.'],
      ['kenya/maasai-mara', 'Big cats, open plains and, in season, river crossings.'],
      ['kenya/samburu', 'Dry northern light, red earth and northern species.'],
      ['tanzania/serengeti', 'Vast herds and wide horizons in the migration months.'],
    ],
    know: [
      ['Book a private vehicle', 'It costs more but you decide how long to stay. Ask for bean bags or camera mounts.'],
      ['Drones need permits', 'Flying drones in parks is restricted and usually needs government permission. Check before you pack one.'],
      ['Ask before photographing people', 'Always ask first, and respect a no. Your guide can help.'],
    ],
  },
  {
    slug: 'family', title: 'Family *holidays*',
    lede: 'Safaris and beach time planned for children: shorter drives, pools, private vehicles and guides who enjoy explaining the bush to young travellers.',
    body: [
      'A family safari works best with fewer moves, longer stays and a private vehicle, so you can stop when children need a break. Many lodges and camps have family rooms and activities for children.',
      'Combining a few days on safari with time on the coast gives a natural rhythm: early game drives, then rest by the sea.',
    ],
    places: [
      ['kenya/laikipia', 'Private conservancies with walks, camel treks and family-friendly lodges.'],
      ['kenya/naivasha', 'Boat trips and walking among giraffe and zebra near Nairobi.'],
      ['kenya/diani', 'Long beach, calm lagoon water at low tide and easy flights from the parks.'],
      ['zanzibar/east-coast', 'Shallow lagoons and a relaxed pace after safari.'],
    ],
    know: [
      ['Check age limits', 'Gorilla treks need travellers aged 15 or over, and some walking safaris and camps set their own minimum age.'],
      ['Talk to a travel health clinic', 'Ask about vaccinations and malaria advice for each child well before you travel.'],
      ['Ask for a private vehicle', 'You set the pace and the stops, which matters more with children than with adults.'],
    ],
  },
  {
    slug: 'multi-country', title: 'Two countries, *one journey*',
    lede: 'Combine the plains, the forest and the coast: Kenya with Tanzania, Uganda with Rwanda, or a safari with Zanzibar.',
    body: [
      'East Africa’s highlights sit close together across borders. A partner who plans the whole route handles transfers, border crossings and the order of places so the season works in your favour.',
      'Popular pairings are the Maasai Mara with the Serengeti, gorilla trekking in Uganda with Rwanda, and any safari followed by a few days on Zanzibar.',
    ],
    places: [
      ['kenya/maasai-mara', 'Pairs with the Serengeti: one ecosystem, two countries.'],
      ['tanzania/serengeti', 'Follow the migration across the border, depending on the month.'],
      ['uganda/bwindi', 'Combine with Rwanda’s volcanoes for two gorilla regions.'],
      ['zanzibar/stone-town', 'The classic end to a safari, a short flight from the northern parks.'],
    ],
    know: [
      ['Check visas for each country', 'The East Africa Tourist Visa covers Kenya, Rwanda and Uganda together, but not Tanzania. Check current rules on each government’s website.'],
      ['Allow for border time', 'Land crossings take time. Regional flights save days on longer routes.'],
      ['One partner, one plan', 'Ask a partner who operates in both countries, so one company is responsible for the whole trip.'],
    ],
  },
  {
    slug: 'luxury', title: 'Luxury, *quietly done*',
    lede: 'Private conservancies, small camps, island stays and guides of your own: space and service rather than glitter.',
    body: [
      'In East Africa luxury usually means fewer people: low-density conservancies, camps with a handful of tents, a private guide and vehicle, and flights between areas instead of long drives.',
      'The best of these places also put money back into conservation and the communities who lease the land. Ask partners what their fees support.',
    ],
    places: [
      ['kenya/laikipia', 'Private ranches and conservancies with walking, riding and few vehicles.'],
      ['kenya/maasai-mara', 'Conservancies around the reserve limit vehicles at sightings.'],
      ['zanzibar/mnemba', 'An island setting with reef snorkelling off the shore.'],
      ['rwanda/volcanoes', 'Lodges on the volcano slopes for gorilla treks.'],
    ],
    know: [
      ['Ask how many guests share the area', 'Low density is what you are paying for. Partners can tell you vehicle and bed limits.'],
      ['Fly between parks', 'Light aircraft save long drives. Check the soft-bag luggage limits, often 15kg.'],
      ['Conservancy fees are separate', 'They support landowners and conservation and are shown on their own line where partners list them.'],
    ],
  },
];

export const experienceBySlug = (s: string) => experienceGuides.find((g) => g.slug === s);
