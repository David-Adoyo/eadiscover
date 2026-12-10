import type { Source } from './types';

/**
 * Destination pages. Keyed by "{guide}/{place}". Each page also inherits its
 * country guide's photo, months, map and practical rules. `sources` are keys
 * into the country guide's sources; `extra` adds sources only this page needs.
 */
export type PlaceDetail = {
  tagline: string;
  intro: [string, string];
  gateway: string;
  gettingThere: string;
  bestTime: string;
  highlights: { title: string; body: string }[];
  goodToKnow?: string;
  sources?: string[];
  extra?: Source[];
};

export const placeDetails: Record<string, PlaceDetail> = {
  /* ───────────────────────────── Kenya ───────────────────────────── */
  'kenya/maasai-mara': {
    tagline: 'Big skies, *big cats*, and the river the herds must cross.',
    intro: [
      'The Maasai Mara is the Kenyan end of the Serengeti ecosystem: rolling grassland, scattered acacias and some of the highest densities of lion, leopard and cheetah anywhere in Africa.',
      'The national reserve is ringed by conservancies on Maasai-owned land. Staying in one means fewer vehicles at each sighting and activities the reserve doesn’t allow, such as guided walks and night drives.',
    ],
    gateway: 'Light aircraft from Nairobi',
    gettingThere: 'Scheduled light aircraft fly from Nairobi’s Wilson Airport to airstrips in the reserve and conservancies in about an hour. By road it is a full day’s drive from Nairobi.',
    bestTime: 'July to October for the river crossings, which follow the herds and can’t be timed exactly. The big cats are here all year.',
    highlights: [
      { title: 'River crossings', body: 'When the herds reach the Mara River, usually from July, they gather on the banks and cross in surges. Patience is part of it: some days nothing happens, some days thousands cross.' },
      { title: 'Conservancy stays', body: 'Limited vehicle numbers, guided walks and night drives, with lease fees going to the Maasai families who own the land.' },
      { title: 'Dawn balloon flights', body: 'An hour drifting over the plains at first light, usually followed by breakfast in the grass where you land.' },
      { title: 'Maasai-led visits', body: 'Arrange visits through your camp or conservancy so that they are led, and paid for, by the community itself.' },
    ],
    sources: ['migration', 'maraConservancies'],
  },
  'kenya/amboseli': {
    tagline: 'Elephants on the plain, *Kilimanjaro* on the horizon.',
    intro: [
      'Amboseli lies on Kenya’s border with Tanzania, below the northern face of Kilimanjaro. Most of the park is dry and dusty, but springs fed by the mountain’s snowmelt keep its swamps green all year.',
      'The swamps draw elephants in from the surrounding country, and Amboseli’s herds are among the most closely studied in Africa. Clear mornings bring the classic view: elephants walking in front of the mountain.',
    ],
    gateway: 'Road or light aircraft from Nairobi',
    gettingThere: 'About four to five hours by road from Nairobi, or a short scheduled flight to the park’s airstrip.',
    bestTime: 'The dry months, June to October and January to February. Kilimanjaro is usually clearest early in the morning.',
    highlights: [
      { title: 'Elephant families', body: 'Large, relaxed herds that move between the swamps and the bush each day, easy to watch at close range.' },
      { title: 'Observation Hill', body: 'A short climb with a wide view over the swamps and plains, and a good place to stretch your legs.' },
      { title: 'Mountain mornings', body: 'Kilimanjaro is often hidden by cloud by midday. Be out at first light for the clearest view.' },
    ],
  },
  'kenya/tsavo': {
    tagline: 'Red earth, *black lava*, and room to breathe.',
    intro: [
      'Tsavo is two national parks, East and West, split by the road and railway between Nairobi and Mombasa. Together they make one of the largest protected areas in Kenya.',
      'Tsavo East is flat, open and known for elephants dusted red by the soil. Tsavo West is hillier and more varied, with volcanic cones, lava flows and clear springs.',
    ],
    gateway: 'Road or railway between Nairobi and Mombasa',
    gettingThere: 'Both parks are reached by road from Nairobi or Mombasa. The Madaraka Express train between the two cities stops at Voi and Mtito Andei, close to the park gates.',
    bestTime: 'The dry months, June to October and January to February, when animals gather at waterholes.',
    highlights: [
      { title: 'Mzima Springs', body: 'Crystal-clear pools in Tsavo West fed by water filtered through lava, with hippos and crocodiles in the shallows.' },
      { title: 'Red elephants', body: 'Tsavo East’s herds coat themselves in the park’s red dust, which makes them easy to recognise.' },
      { title: 'Lava and volcanic cones', body: 'Tsavo West’s Shetani lava flow and Chaimu crater show how recently this landscape was shaped by volcanoes.' },
      { title: 'A safari on the way to the sea', body: 'Tsavo fits easily between Nairobi and the coast, so it pairs well with a few days on the beach.' },
    ],
  },
  'kenya/nairobi': {
    tagline: 'A national park *on the city’s edge*.',
    intro: [
      'Nairobi is where most journeys in Kenya begin, and it deserves more than an overnight stop. Nairobi National Park, the country’s first, sits within sight of the city’s towers, with rhinos, lions and giraffes on its plains.',
      'In the suburbs of Karen and Langata, two of Kenya’s best-known conservation projects welcome visitors: one cares for orphaned elephants, the other for the endangered Rothschild’s giraffe.',
    ],
    gateway: 'Jomo Kenyatta International Airport (NBO)',
    gettingThere: 'Nairobi’s main airport is about 30 minutes to an hour from the city centre and the park, depending on traffic. Wilson Airport, for safari flights, is close to the park.',
    bestTime: 'All year. The dry months, June to October and January to February, are best for the national park.',
    highlights: [
      { title: 'Nairobi National Park', body: 'One of the most reliable places in Kenya to see black and white rhinos, with the skyline behind them.' },
      { title: 'Orphaned elephants', body: 'Watch keepers feed young orphaned elephants who will one day return to the wild. Visits must be booked ahead.' },
      { title: 'The Giraffe Centre', body: 'A breeding and education centre for the Rothschild’s giraffe, where you meet the animals at eye level from a raised platform.' },
    ],
  },
  'kenya/laikipia': {
    tagline: 'Rhino country on the *shoulder of a mountain*.',
    intro: [
      'The Laikipia plateau stretches north and west from Mount Kenya: high, dry country divided into private and community conservancies, many of them working farms and ranches as well as wildlife areas.',
      'It is one of the best places in Kenya to see black and white rhinos, and to explore on foot, on horseback or by camel. Mount Kenya, the country’s highest mountain, rises to the south.',
    ],
    gateway: 'Light aircraft to Nanyuki',
    gettingThere: 'Scheduled flights from Nairobi to Nanyuki and conservancy airstrips take around an hour; by road it is about four hours.',
    bestTime: 'The dry months, June to October and January to February. Laikipia stays drier than the Mara in the short rains.',
    highlights: [
      { title: 'Rhino conservancies', body: 'Lewa and Ol Pejeta are among Kenya’s most important rhino sanctuaries. Ol Pejeta is home to the last two northern white rhinos.' },
      { title: 'On foot and on horseback', body: 'Many Laikipia conservancies allow walking safaris, riding and camel treks, with an armed ranger or trained guide.' },
      { title: 'Mount Kenya', body: 'Africa’s second-highest mountain. Trekkers can reach Point Lenana in four to five days without technical climbing.' },
    ],
  },
  'kenya/samburu': {
    tagline: 'Dry country and *rare northern species*.',
    intro: [
      'Samburu National Reserve and its neighbours, Buffalo Springs and Shaba, lie along the Ewaso Ng’iro river in Kenya’s arid north. The river is a lifeline: elephants, lions and leopards follow it through the dry season.',
      'This is the place to see animals that don’t live further south, the so-called Samburu five: Grévy’s zebra, reticulated giraffe, Somali ostrich, beisa oryx and the long-necked gerenuk.',
    ],
    gateway: 'Light aircraft or road via Isiolo',
    gettingThere: 'Scheduled flights from Nairobi reach the reserve’s airstrips in about an hour and a half. By road it is around six hours, via Nanyuki and Isiolo.',
    bestTime: 'The dry months, June to October and January to February, when wildlife stays close to the river.',
    highlights: [
      { title: 'The Samburu five', body: 'Grévy’s zebra, reticulated giraffe, Somali ostrich, beisa oryx and gerenuk: five species adapted to dry country.' },
      { title: 'River life', body: 'Elephants cross and drink along the Ewaso Ng’iro, and leopards rest in the riverside trees.' },
      { title: 'Samburu culture', body: 'Community-run conservancies around the reserve offer visits led by Samburu guides.' },
    ],
  },
  'kenya/naivasha': {
    tagline: 'A Rift Valley lake *at walking pace*.',
    intro: [
      'Lake Naivasha is a freshwater lake on the floor of the Great Rift Valley, an easy drive from Nairobi. Its shores are lined with fever trees and papyrus, and its waters with hippos and birds.',
      'It is a gentle contrast to a classic safari: boat trips, walks among grazing animals and cycling through the cliffs of Hell’s Gate National Park, all within a short distance.',
    ],
    gateway: 'Road from Nairobi',
    gettingThere: 'Around two hours by road from Nairobi, making it a natural first or last stop on the way to the Maasai Mara.',
    bestTime: 'All year. The dry months are best for walking and cycling.',
    highlights: [
      { title: 'Boat trips', body: 'Slow trips on the lake to see hippos, pelicans and fish eagles at close range.' },
      { title: 'Walking with giraffes', body: 'On Crescent Island and in private sanctuaries around the lake, you can walk among giraffe, zebra and antelope.' },
      { title: 'Hell’s Gate National Park', body: 'One of few Kenyan parks you can explore by bike or on foot, through red cliffs and a narrow gorge.' },
    ],
  },
  'kenya/diani': {
    tagline: 'White sand, *warm water*, and the reef offshore.',
    intro: [
      'Diani is a long beach on Kenya’s south coast, about 30km south of Mombasa. A coral reef offshore keeps the water calm and clear for much of the year, and the beach is backed by palms and coastal forest.',
      'It is a favourite place to rest after a safari, with snorkelling, diving and kitesurfing, and the forests behind the beach are home to the rare Angolan colobus monkey.',
    ],
    gateway: 'Flights to Ukunda (Diani) or Mombasa',
    gettingThere: 'Scheduled flights from Nairobi land at Ukunda airstrip, minutes from the beach, in about an hour. Mombasa’s international airport is around an hour and a half away by road and ferry.',
    bestTime: 'December to March and June to October are driest. The long rains, roughly April to May, are the wettest months.',
    highlights: [
      { title: 'Reef and marine park', body: 'Snorkel and dive on the reef, or take a boat south to Kisite-Mpunguti Marine Park, known for dolphins.' },
      { title: 'Colobus monkeys', body: 'A local conservation group protects the Angolan colobus in the forests behind the beach, with rope bridges over the road.' },
      { title: 'Wind and water', body: 'Steady trade winds make Diani a popular place to learn to kitesurf.' },
    ],
  },
  'kenya/lamu': {
    tagline: 'A Swahili town *with no cars*.',
    intro: [
      'Lamu Old Town is one of the oldest continuously lived-in towns in East Africa and a UNESCO World Heritage Site. Its narrow lanes are too small for cars, so donkeys and boats still do the work.',
      'Life moves at the pace of the tide. Dhows sail the channel between Lamu and Manda islands, and the village of Shela, a walk along the shore, has a long, quiet beach.',
    ],
    gateway: 'Flights to Manda Island',
    gettingThere: 'Scheduled flights from Nairobi and Mombasa land on Manda Island, a short boat ride across the channel from Lamu town.',
    bestTime: 'The dry months, December to March and July to October. Many places close during the long rains, around May.',
    highlights: [
      { title: 'The old town', body: 'Carved wooden doors, coral-stone houses and mosques, best explored on foot with a local guide.' },
      { title: 'Dhow sailing', body: 'Sail the channel at sunset, or take a full day to the mangroves and neighbouring islands.' },
      { title: 'Shela beach', body: 'A long stretch of sand and dunes at the edge of Shela village.' },
    ],
    goodToKnow: 'UK advice is against all travel to mainland Lamu County. Lamu and Manda islands are excluded from that advice. Check your government’s latest advice and your insurance before you book.',
    sources: ['unescoLamu', 'fcdoWarnings'],
  },

  /* ──────────────────────────── Tanzania ─────────────────────────── */
  'tanzania/serengeti': {
    tagline: 'Grass to *the edge of the world*.',
    intro: [
      'The Serengeti is Tanzania’s most famous national park and the heart of the great migration, the year-round movement of more than a million wildebeest with zebra and gazelle.',
      'Where you stay depends on the season. The herds spend the start of the year on the southern plains, move west and north through the middle of the year, and reach the Mara River in the far north from around July.',
    ],
    gateway: 'Light aircraft from Arusha',
    gettingThere: 'Scheduled flights from Arusha and Kilimanjaro reach airstrips across the park in one to two hours. By road it is a long day’s drive from Arusha, through the Ngorongoro highlands.',
    bestTime: 'January to February for calving in the south; June to October for the dry season and, from July, the northern river crossings.',
    highlights: [
      { title: 'Calving season', body: 'Early in the year, hundreds of thousands of calves are born on the short-grass plains in a few weeks, and predators follow.' },
      { title: 'Central Serengeti', body: 'The Seronera valley has water all year and some of the best big-cat viewing in the park in every season.' },
      { title: 'The northern river', body: 'From around July, the herds cross the Mara River near the Kenyan border. Fewer camps make it quieter than the Kenyan side.' },
    ],
    sources: ['unescoSerengeti', 'migration'],
  },
  'tanzania/ngorongoro': {
    tagline: 'A volcano *full of wildlife*.',
    intro: [
      'The Ngorongoro Crater is the collapsed caldera of an ancient volcano, its walls rising hundreds of metres around a floor of grassland, swamp and a soda lake. Wildlife lives there all year.',
      'The crater is part of the wider Ngorongoro Conservation Area, where Maasai herders live alongside wildlife, and which also includes Olduvai Gorge, one of the world’s most important sites for the study of human origins.',
    ],
    gateway: 'Road from Arusha',
    gettingThere: 'About three to four hours by road from Arusha, usually combined with Tarangire, Lake Manyara or the Serengeti.',
    bestTime: 'All year. The dry season, June to October, is busiest; the green months bring fewer vehicles.',
    highlights: [
      { title: 'The crater floor', body: 'Lions, elephants, buffalo, hippos and one of Tanzania’s last populations of black rhino, all in one bowl.' },
      { title: 'The crater rim', body: 'Lodges and camps on the rim look straight down into the caldera. Mornings are cold: bring a warm layer.' },
      { title: 'Olduvai Gorge', body: 'A small museum at the gorge tells the story of the early human fossils found here.' },
    ],
    sources: ['unescoNgorongoro'],
  },
  'tanzania/kilimanjaro': {
    tagline: 'Farmland to glaciers, *one step at a time*.',
    intro: [
      'Kilimanjaro is the highest mountain in Africa, at 5,895m, and one of the highest free-standing mountains in the world. Its climb passes through farmland, rainforest, heather, alpine desert and, at the top, ice.',
      'No technical climbing is needed, but altitude makes it a serious undertaking. Climbs must be made with a licensed guide, and most take six to nine days by one of several routes.',
    ],
    gateway: 'Kilimanjaro International Airport (JRO)',
    gettingThere: 'Kilimanjaro International Airport is about an hour from Moshi, the main base for climbs, and there are flights from Nairobi, Dar es Salaam and Europe.',
    bestTime: 'The drier months, January to March and June to October. The long rains, roughly April and May, make the trails wet and cloudy.',
    highlights: [
      { title: 'Choosing a route', body: 'Longer routes such as Lemosho and the Northern Circuit give your body more time to adjust to altitude and have higher success rates.' },
      { title: 'Summit night', body: 'Most climbers set off around midnight to reach Uhuru Peak at sunrise, then descend the same day.' },
      { title: 'The crew', body: 'Porters, cooks and guides make every climb possible. Choose an operator that treats them fairly.' },
    ],
    goodToKnow: 'Wildfires were reported on Kilimanjaro in October 2026. Check the latest advice before you climb, and talk to a travel clinic about altitude illness before you go.',
    sources: ['unescoKili', 'kpap', 'fcdoRegional'],
  },
  'tanzania/tarangire': {
    tagline: 'Baobabs, *a river*, and the elephants that need it.',
    intro: [
      'Tarangire National Park is named after the river that runs through it, the only reliable water for miles around in the dry season. From roughly June to October, animals gather here in large numbers.',
      'Its landscape is unlike the open plains further north: giant baobab trees, swamps and rolling bush. It is often the first park on a northern Tanzania safari.',
    ],
    gateway: 'Road from Arusha',
    gettingThere: 'About two hours by road from Arusha, on the way to Ngorongoro and the Serengeti. There is also an airstrip for light aircraft.',
    bestTime: 'June to October, when the river draws in the elephants. It is quieter and greener in the rains.',
    highlights: [
      { title: 'Elephant herds', body: 'In the dry season, Tarangire has some of the largest gatherings of elephants in northern Tanzania.' },
      { title: 'Baobab country', body: 'Ancient baobabs, some hollowed by elephants, stand across the park.' },
      { title: 'Beyond the park', body: 'Camps in the surrounding areas offer walking safaris and night drives that aren’t allowed inside the park itself.' },
    ],
  },

  /* ──────────────────────────── Zanzibar ─────────────────────────── */
  'zanzibar/stone-town': {
    tagline: 'Lanes, doors and *a thousand years* of trade.',
    intro: [
      'Stone Town is the old heart of Zanzibar City, a UNESCO World Heritage Site where Swahili, Arab, Indian and European influences meet in coral-stone houses, mosques and churches.',
      'It also carries a painful history as one of the East African coast’s main slave-trading centres. The memorial and exhibition at the Anglican cathedral, built on the site of the last slave market, tell that story with care.',
    ],
    gateway: 'Zanzibar airport (ZNZ) or ferry from Dar es Salaam',
    gettingThere: 'Zanzibar’s airport is about 15 minutes from Stone Town. Fast ferries from Dar es Salaam take around two hours.',
    bestTime: 'June to October and December to February are driest. Stone Town is lively all year.',
    highlights: [
      { title: 'A walking tour', body: 'The lanes are a maze. A local guide brings the carved doors, merchants’ houses and hidden courtyards to life.' },
      { title: 'Forodhani Gardens', body: 'The waterfront gardens fill with food stalls every evening: grilled seafood, Zanzibar pizza and sugarcane juice.' },
      { title: 'The slave market memorial', body: 'At the Anglican cathedral, an exhibition and memorial remember the people traded through Zanzibar.' },
    ],
    sources: ['unescoStoneTown'],
  },
  'zanzibar/east-coast': {
    tagline: 'Where the sea *goes out to play*.',
    intro: [
      'Zanzibar’s east coast is a string of fishing villages and beaches, from Matemwe in the north to Jambiani in the south. The reef sits far offshore, so at low tide the sea draws back across wide, shallow lagoons.',
      'At high tide the lagoons fill with calm, warm water. In between, you can walk out across the sand to see seaweed farms, starfish and local fishermen at work.',
    ],
    gateway: 'Road from Zanzibar airport',
    gettingThere: 'About an hour by road from the airport or Stone Town.',
    bestTime: 'June to October and December to February are driest. Steady winds from around June make it a popular place for kitesurfing.',
    highlights: [
      { title: 'Tide-watching', body: 'Plan swims around the tide tables: the difference between high and low water can be dramatic.' },
      { title: 'Kitesurfing', body: 'The shallow lagoons around Paje are a well-known place to learn, with several schools on the beach.' },
      { title: 'Jozani forest', body: 'Inland, Jozani Chwaka Bay National Park protects the Zanzibar red colobus, a monkey found only on the island.' },
    ],
  },
  'zanzibar/mnemba': {
    tagline: 'Clear water, *turtles* and dolphins.',
    intro: [
      'Mnemba is a small island off Zanzibar’s north-east coast, surrounded by a marine conservation area. Its reefs are among the best places on the island for snorkelling and diving.',
      'The island itself is private, but the water around it is open to visitors on licensed boat trips from the beaches of Matemwe and the north.',
    ],
    gateway: 'Boats from Matemwe and the north coast',
    gettingThere: 'Boat trips leave from the north-east coast, about an hour by road from Stone Town; the crossing takes a few minutes.',
    bestTime: 'Calm months between the rains, roughly June to October and December to February.',
    highlights: [
      { title: 'Snorkelling and diving', body: 'Shallow reefs with turtles, reef fish and, often, dolphins in the channel.' },
      { title: 'Choose your boat well', body: 'Look for operators who keep their distance from dolphins and don’t chase them, and who pay the conservation area fee.' },
    ],
  },
  'zanzibar/spice-farms': {
    tagline: 'The island that *smells of cloves*.',
    intro: [
      'Zanzibar was once known as the Spice Island, and cloves were its great export. Farms in the centre of the island still grow cloves, nutmeg, cinnamon, vanilla, black pepper and fruit side by side.',
      'A visit is a gentle morning: walking the plots with a farmer, tasting as you go, and often ending with a lunch cooked with what you’ve just seen growing.',
    ],
    gateway: 'Road from Stone Town',
    gettingThere: 'Most farms are within 30 to 45 minutes by road from Stone Town.',
    bestTime: 'All year. The rains bring the greenest fields.',
    highlights: [
      { title: 'Tasting tours', body: 'Crush, smell and taste each spice straight from the plant, from lemongrass to fresh nutmeg.' },
      { title: 'Cooking lessons', body: 'Some farms and village families teach Swahili dishes using the spices you’ve just picked.' },
    ],
  },

  /* ───────────────────────────── Uganda ──────────────────────────── */
  'uganda/bwindi': {
    tagline: 'An hour with *a gorilla family*.',
    intro: [
      'Bwindi Impenetrable National Park is a steep, ancient rainforest in Uganda’s south-west and a UNESCO World Heritage Site. It is home to around half of the world’s mountain gorillas.',
      'Treks to habituated families leave from four sectors: Buhoma, Ruhija, Rushaga and Nkuringo. Finding the gorillas can take an hour or most of a day; once you do, you spend one hour with them.',
    ],
    gateway: 'Light aircraft to Kihihi or Kisoro',
    gettingThere: 'Light aircraft from Entebbe reach Kihihi or Kisoro in about two hours. By road it is a long day from Kampala, or around four to five hours from Kigali in Rwanda to the southern sectors.',
    bestTime: 'The drier months, June to September and December to February. Permits are cheaper in April, May and November.',
    highlights: [
      { title: 'Gorilla trekking', body: 'US$800 per permit (US$600 in April, May and November). Groups are small, the minimum age is 15, and time with the family is one hour.' },
      { title: 'Habituation experience', body: 'Spend up to four hours with a family still getting used to people. US$1,500, rising to US$1,800 from 1 January 2027.' },
      { title: 'Community walks', body: 'Visits around the park edge, including with the Batwa, the forest’s first people, led by community guides.' },
    ],
    goodToKnow: 'Don’t trek if you have a cold or other infectious illness: gorillas can catch human diseases. Book permits well ahead for the dry months.',
    sources: ['unescoBwindi', 'permits'],
  },
  'uganda/murchison-falls': {
    tagline: 'The Nile at *full force*.',
    intro: [
      'Murchison Falls National Park is Uganda’s largest, cut in two by the Victoria Nile. At its centre, the river forces itself through a gap in the rock just a few metres wide and plunges into the gorge below.',
      'North of the river are open savannah plains with giraffe, elephants, buffalo and lions. Downstream, the river slows into a wide delta where boats look for the rare shoebill.',
    ],
    gateway: 'Road from Kampala, or light aircraft',
    gettingThere: 'About five to six hours by road from Kampala, often via the Ziwa Rhino Sanctuary. Light aircraft fly to the park’s airstrips.',
    bestTime: 'The drier months, December to February and June to September, for game drives.',
    highlights: [
      { title: 'Boat to the falls', body: 'A launch trip upstream passes hippos, crocodiles and elephants on the banks before stopping below the falls.' },
      { title: 'The top of the falls', body: 'A short walk takes you to the edge of the gorge, where you can feel the spray.' },
      { title: 'The delta', body: 'An early boat trip into the papyrus of the Nile delta is one of the best chances to see a shoebill.' },
    ],
  },
  'uganda/queen-elizabeth': {
    tagline: 'Lions in the trees, *hippos* in the channel.',
    intro: [
      'Queen Elizabeth National Park stretches across the floor of the Albertine Rift, between Lakes Edward and George, with the Rwenzori mountains on the horizon.',
      'Its landscapes range from savannah and crater lakes to forest gorges. In the southern Ishasha sector, lions often rest in the branches of fig trees.',
    ],
    gateway: 'Road from Kampala or Bwindi',
    gettingThere: 'About six to seven hours by road from Kampala. It sits between Kibale Forest and Bwindi, so it fits naturally into a western Uganda route.',
    bestTime: 'The drier months, June to September and December to February.',
    highlights: [
      { title: 'Kazinga Channel', body: 'A boat trip along the channel between the two lakes passes some of the densest groups of hippos in Africa, plus elephants, buffalo and birds.' },
      { title: 'Ishasha lions', body: 'The tree-climbing lions of the south are a rare sight. Your guide will know their favourite trees.' },
      { title: 'Kyambura Gorge', body: 'A sunken forest gorge with a community of chimpanzees that can be tracked on foot with a ranger.' },
    ],
  },
  'uganda/jinja': {
    tagline: 'Where the Nile *begins its journey*.',
    intro: [
      'Jinja sits on the shore of Lake Victoria, where the Nile leaves the lake to begin its long journey north to the Mediterranean. It is Uganda’s capital of adventure.',
      'Raft, kayak or paddleboard on the river, or take a slow boat to the spot where the Nile begins. It is an easy trip from Kampala and a good first stop after landing at Entebbe.',
    ],
    gateway: 'Road from Kampala or Entebbe',
    gettingThere: 'Around two to three hours by road from Kampala, depending on traffic.',
    bestTime: 'All year. Rafting runs in every season.',
    highlights: [
      { title: 'White-water rafting', body: 'Full- and half-day trips on the Nile’s rapids with experienced local guides.' },
      { title: 'The source of the Nile', body: 'A short boat trip to the point where the river leaves Lake Victoria.' },
      { title: 'Sunset cruises', body: 'Calm evening trips on the river, with birds and fishermen on the water.' },
    ],
  },
  'uganda/rwenzori': {
    tagline: 'The *Mountains of the Moon*.',
    intro: [
      'The Rwenzori mountains run along Uganda’s border with the Democratic Republic of the Congo. Their highest peak, Margherita, is one of the highest in Africa, and their summits hold glaciers.',
      'The lower slopes are a strange and beautiful world of bamboo, giant heather, giant lobelias and moss. Foothill walks suit most people; the high circuits are tough, wet, multi-day treks.',
    ],
    gateway: 'Road to Kasese',
    gettingThere: 'About six to seven hours by road from Kampala to Kasese, the base for most treks. Light aircraft fly to Kasese airstrip.',
    bestTime: 'The drier months, June to August and December to February. It can rain on the mountains in any month.',
    highlights: [
      { title: 'Foothill walks', body: 'Day and overnight walks through farmland and forest to waterfalls and viewpoints, with local guides.' },
      { title: 'The central circuit', body: 'A demanding trek of around a week into the high valleys, for experienced hikers.' },
      { title: 'Rare plants', body: 'Giant lobelias and groundsels that grow nowhere outside Africa’s high mountains.' },
    ],
    sources: ['unescoRwenzori'],
  },

  /* ───────────────────────────── Rwanda ──────────────────────────── */
  'rwanda/volcanoes': {
    tagline: 'Gorillas on the slopes *of the Virungas*.',
    intro: [
      'Volcanoes National Park protects the Rwandan side of the Virunga volcanoes, a chain of peaks shared with Uganda and the Democratic Republic of the Congo. Its bamboo and cloud forest is home to mountain gorillas and golden monkeys.',
      'Twelve habituated gorilla families can be visited here, each by up to eight people a day, for one hour. The town of Musanze, below the volcanoes, is the base for most visits.',
    ],
    gateway: 'Road from Kigali',
    gettingThere: 'About two to two and a half hours by road from Kigali to Musanze and the park headquarters at Kinigi.',
    bestTime: 'The drier months, June to September and December to February. Permits are available all year.',
    highlights: [
      { title: 'Gorilla trekking', body: 'US$1,500 per permit, booked through Rwanda Development Board. The minimum age is 15.' },
      { title: 'Golden monkeys', body: 'Playful, bright-coated monkeys in the bamboo forest. Treks are open from the age of 12.' },
      { title: 'Dian Fossey’s grave and Mount Bisoke', body: 'Hike to the research camp where Dian Fossey worked and is buried, or climb Bisoke to its crater lake.' },
    ],
    goodToKnow: 'You may be refused entry if you have a cold, flu or other contagious illness, to protect the gorillas. Permits are not refunded for illness.',
    sources: ['rdb', 'permits'],
  },
  'rwanda/kigali': {
    tagline: 'A calm capital *on a hundred hills*.',
    intro: [
      'Kigali is one of the cleanest and most orderly cities in Africa, spread across green hills. Most visitors arrive here, and it is worth staying a day or two before heading out to the parks.',
      'Start at the Kigali Genocide Memorial, which tells the story of 1994 with great dignity. Then explore the markets, the art studios and a growing restaurant scene.',
    ],
    gateway: 'Kigali International Airport (KGL)',
    gettingThere: 'Kigali’s airport is about 20 to 30 minutes from the city centre.',
    bestTime: 'All year.',
    highlights: [
      { title: 'Kigali Genocide Memorial', body: 'The memorial and the resting place of more than 250,000 victims. Allow at least two hours.' },
      { title: 'Markets', body: 'Kimironko market for fabrics, baskets and fresh produce; tailors can make clothes from kitenge cloth in a day or two.' },
      { title: 'Art and food', body: 'Studios such as Inema, and restaurants serving Rwandan and international food with views over the hills.' },
    ],
  },
  'rwanda/lake-kivu': {
    tagline: 'Blue water and *terraced hills*.',
    intro: [
      'Lake Kivu runs along Rwanda’s western border, a long, deep lake framed by terraced hills and dotted with islands. Its lakeside towns, Karongi (Kibuye) and Rubavu (Gisenyi), are quiet places to rest.',
      'Swim, kayak between the islands, take a boat at dusk to hear the fishermen sing as they head out, or walk or cycle sections of the Congo Nile Trail along the shore.',
    ],
    gateway: 'Road from Kigali or Musanze',
    gettingThere: 'About three hours by road from Kigali to Karongi, or one to two hours from Musanze to Rubavu.',
    bestTime: 'The drier months, June to September and December to February.',
    highlights: [
      { title: 'Island boat trips', body: 'From Karongi, boats visit nearby islands, including one known for its colony of fruit bats.' },
      { title: 'The Congo Nile Trail', body: 'A long-distance route along the lake’s shore, walked or cycled in sections over a few days.' },
      { title: 'Fishermen at dusk', body: 'Wooden boats set out in groups each evening, with the crews singing to keep their rhythm.' },
    ],
    goodToKnow: 'UK advice is against all but essential travel within 10km of the DRC border in Rusizi District, at the lake’s southern end, including the islands there. Karongi and Rubavu are outside that area. Check the latest before you book.',
    sources: ['fcdoRegional'],
  },
  'rwanda/nyungwe': {
    tagline: 'Old rainforest, *high above the ground*.',
    intro: [
      'Nyungwe National Park, in Rwanda’s south-west, protects one of Africa’s oldest and most diverse mountain rainforests. It joined UNESCO’s World Heritage List in 2023.',
      'It is home to chimpanzees, large troops of Angolan colobus and hundreds of bird species. Trails wind through the forest to waterfalls, and a canopy walkway hangs high above the valley.',
    ],
    gateway: 'Road from Kigali',
    gettingThere: 'About five to six hours by road from Kigali, through Huye. It pairs well with Lake Kivu.',
    bestTime: 'The drier months, June to September and December to February, are best for chimpanzee trekking.',
    highlights: [
      { title: 'Chimpanzee trekking', body: 'Early-morning treks to find habituated chimpanzees. Confirm the current fee when you book.' },
      { title: 'Canopy walkway', body: 'A suspension bridge high in the treetops, reached by a forest trail.' },
      { title: 'Waterfall trails', body: 'Marked trails of a few hours through the forest to waterfalls and viewpoints.' },
    ],
    sources: ['unescoNyungwe', 'permits'],
  },
};
