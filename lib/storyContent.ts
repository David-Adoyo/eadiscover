/**
 * Full text of the stories listed in lib/data.ts. Facts follow the sourced
 * destination guides (lib/guides); seasons are likelihoods, never promises.
 * Body lines use the same format as lib/legal.ts.
 */
export type StoryBody = {
  slug: string; minutes: number; published: string; byline: string;
  sections: { h?: string; body: string[] }[];
  sources: { label: string; url: string }[];
  related: { label: string; href: string }[];
};

export const storyBodies: StoryBody[] = [
  {
    slug: 'reading-the-great-migration', minutes: 7, published: '11 December 2026', byline: 'East Africa Discover editors',
    sections: [
      { body: [
        'Every year, more than a million wildebeest, with zebra and gazelle, travel a great loop through the Serengeti in Tanzania and the Maasai Mara in Kenya. There is no start and no finish. The herds follow the rain, because the rain grows the grass.',
        'That is the single most useful thing to know when you plan. The migration is not a timetable. It is a pattern, and in any given year it can run a few weeks early or late. Plan for where the herds are likely to be, and choose a place that is rewarding even if they are not.',
      ] },
      { h: 'January to March: the southern plains', body: [
        'After the short rains, the herds gather on the short-grass plains of the southern Serengeti and the edge of the Ngorongoro Conservation Area. The grass here is rich in minerals, and in a few weeks, usually around February, hundreds of thousands of calves are born.',
        'Predators follow the calving closely, so this is a strong time for lions, cheetahs and hyenas. Camps in the south move or open for these months.',
      ] },
      { h: 'April and May: the long rains', body: [
        'The long rains arrive and the herds start to move north and west through the central Serengeti. Some camps close, roads can be heavy going, and prices are usually lower.',
        'The landscape is at its greenest and quietest. The Seronera valley in the centre holds water and wildlife all year, so it is a good base when the herds are on the move.',
      ] },
      { h: 'June and July: the western corridor and the turn north', body: [
        'As the plains dry out, the herds move through the western Serengeti, where they cross the Grumeti River, and then turn north.',
        'The dry season begins. Vegetation thins, animals gather near water and game viewing generally becomes easier across the region.',
      ] },
      { h: 'July to October: the Mara River', body: [
        'From around July, the herds reach the far north of the Serengeti and cross back and forth over the Mara River into Kenya’s Maasai Mara. The river crossings are the famous image of the migration.',
        'Crossings happen when they happen. A herd may gather on the bank for hours and turn away, or cross several times in a day. A good guide will read the herds and the river, and patience is part of the experience.',
        'The Kenyan side is busier, with more camps and vehicles. The Maasai-owned conservancies around the reserve limit vehicle numbers. The Tanzanian side of the river has fewer camps and is quieter.',
      ] },
      { h: 'November and December: back south', body: [
        'With the short rains, the herds move back south through the eastern Serengeti towards the calving grounds, and the loop begins again.',
      ] },
      { h: 'How to plan without chasing', body: [
        '- Choose the experience first. Calving and predators: January to March in the south. River crossings: July to October in the north.',
        '- Stay three nights or more in one area. More time means more chances, and less time in a vehicle getting there.',
        '- Pick a place that is good on its own. The central Serengeti and the Mara conservancies have resident wildlife all year.',
        '- Book early for July to October. It is the busiest season on both sides of the border.',
        '- Ask your guide or partner where the herds have been in recent weeks before you fix the route.',
      ] },
    ],
    sources: [
      { label: 'serengeti.com — The Great Migration', url: 'https://www.serengeti.com/great-migration-africa.php' },
      { label: 'UNESCO — Serengeti National Park', url: 'https://whc.unesco.org/en/list/156/' },
      { label: 'UNESCO — Ngorongoro Conservation Area', url: 'https://whc.unesco.org/en/list/39/' },
    ],
    related: [
      { label: 'Serengeti guide', href: '/destinations/tanzania/serengeti' },
      { label: 'Maasai Mara guide', href: '/destinations/kenya/maasai-mara' },
      { label: 'Seasons, month by month', href: '/seasons' },
    ],
  },
  {
    slug: 'the-case-for-slow-safari', minutes: 5, published: '11 December 2026', byline: 'East Africa Discover editors',
    sections: [
      { body: [
        'Many first safaris are built like a checklist: five parks in seven days, a new lodge every night, long drives between them, and a quiet competition to see the most animals. It is possible, and people come home with good photographs. But it is not the only way, and often not the best one.',
        'A slow safari turns that around. Fewer places, more nights in each, and, ideally, one guide for the whole trip.',
      ] },
      { h: 'What changes when you stay longer', body: [
        '**You see more, not less.** Wildlife does not keep a schedule. The leopard that was not there on your first afternoon may be in the same tree on your third morning. Three nights in one place give you six game drives in the same landscape, and a guide who knows where the animals were yesterday.',
        '**You spend your time watching, not driving.** Road transfers between parks can take most of a day. Each move you cut gives you back hours in the bush.',
        '**You get to know your guide.** A guide who has spent several days with you knows what you love, how long you like to wait and when to move on. That relationship is the heart of a good safari.',
        '**You understand a place.** Staying put lets you walk, visit a community, go out at night where it is permitted, or simply sit at camp and watch what comes to drink.',
      ] },
      { h: 'Why it is better for the places you visit', body: [
        'Fewer transfers mean less driving and fewer light-aircraft hops. Longer stays mean more of your money goes to fewer, often smaller, local businesses, and to the conservancies and communities around them.',
      ] },
      { h: 'How to build one', body: [
        '- Choose two areas, not five. In Kenya, for example, a conservancy beside the Maasai Mara and the Laikipia plateau. In Tanzania, the central Serengeti and Tarangire.',
        '- Stay at least three nights in each.',
        '- Ask for the same guide throughout, or a private vehicle so you set the pace.',
        '- Add a day with nothing planned. It is often the best day of the trip.',
        '- End somewhere restful, such as the coast, rather than with a last-minute dash to one more park.',
      ] },
      { body: [
        'Slow does not have to mean expensive. Fewer flights and transfers can make the cost similar, or lower. Tell us what you want to feel on the trip, not just what you want to see, and we will plan it around that.',
      ] },
    ],
    sources: [],
    related: [
      { label: 'Plan a journey', href: '/plan' },
      { label: 'Kenya guide', href: '/destinations/kenya' },
      { label: 'Tanzania guide', href: '/destinations/tanzania' },
    ],
  },
  {
    slug: 'northern-tanzania-highlands', minutes: 6, published: '11 December 2026', byline: 'East Africa Discover editors',
    sections: [
      { body: [
        'Between Arusha and the Serengeti, the road climbs into the highlands of northern Tanzania. Most travellers pass through on the way to the plains. It is worth slowing down: this is some of the most beautiful country in East Africa, and it is cool, green and lived in.',
      ] },
      { h: 'The farmland around Karatu', body: [
        'Below the forested slopes of the Ngorongoro highlands, the area around the town of Karatu is farming country: coffee, maize and vegetables on red earth. Many lodges here sit on working farms, and some offer walks through the fields, coffee tours and long lunches made with what is grown there.',
        'It makes a good first or last night of a northern safari, a break from the vehicle and a chance to see daily life in the region.',
      ] },
      { h: 'The crater rim', body: [
        'Climb through the forest and the land falls away: the Ngorongoro Crater, the collapsed caldera of an ancient volcano, its walls rising hundreds of metres around a floor of grassland, swamp and a soda lake.',
        'Lodges and camps on the rim look straight down into it. Mornings are cold and often misty, so bring a warm layer, then watch the cloud lift off the crater floor.',
        'The crater is home to wildlife all year, including lions, elephants, buffalo, hippos and one of Tanzania’s last populations of black rhino. Go down early, when the light is soft and there are fewer vehicles.',
      ] },
      { h: 'Beyond the crater', body: [
        'The crater is part of the wider Ngorongoro Conservation Area, where Maasai herders live alongside wildlife. The conservation area also includes Olduvai Gorge, where a small museum tells the story of the early human fossils found there.',
        'To the east, Tarangire is known for its baobabs and, from roughly June to October, some of the largest elephant herds in the north.',
      ] },
      { h: 'Planning the highlands', body: [
        '- Allow at least two nights: one near Karatu and one on the crater rim.',
        '- Ngorongoro is good all year. The dry season, June to October, is busiest; the green months are quieter.',
        '- Pack for cold. Nights on the rim can be close to freezing, even when the plains below are hot.',
        '- Combine it with the Serengeti and Tarangire. The road from Arusha takes about three to four hours.',
      ] },
    ],
    sources: [
      { label: 'UNESCO — Ngorongoro Conservation Area', url: 'https://whc.unesco.org/en/list/39/' },
    ],
    related: [
      { label: 'Ngorongoro guide', href: '/destinations/tanzania/ngorongoro' },
      { label: 'Tarangire guide', href: '/destinations/tanzania/tarangire' },
      { label: 'Tanzania guide', href: '/destinations/tanzania' },
    ],
  },
];

export const storyBodyBySlug = (s: string) => storyBodies.find((b) => b.slug === s);
