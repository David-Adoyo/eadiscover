import type { ImageId } from './images.generated';

/** Time of day in East Africa Time (UTC+3, no daylight saving). */
export type HeroState = 'dawn' | 'day' | 'golden' | 'night';

export function eatClock(now: Date = new Date()) {
  const eat = new Date(now.getTime() + 3 * 3600_000);
  const h = eat.getUTCHours();
  const m = eat.getUTCMinutes();
  const state: HeroState = h >= 5 && h < 10 ? 'dawn' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'golden' : 'night';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const time = `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  return { h, m, state, time };
}

export const heroStates: Record<HeroState, { image: ImageId; desktop: ImageId; line: string; tone: string; align: 'left' | 'right' }> = {
  dawn: { image: 'heroDawn', desktop: 'keMaraDawn', line: 'First light on the Mara: mist on the grass and the plains waking up.', tone: 'Dawn', align: 'right' },
  day: { image: 'heroDay', desktop: 'heroDay', line: 'On the Zanzibar coast, the water is at its clearest blue.', tone: 'Day', align: 'left' },
  golden: { image: 'heroGolden', desktop: 'heroGolden', line: 'The light is turning gold over the plains.', tone: 'Golden hour', align: 'left' },
  night: { image: 'heroNight', desktop: 'heroNight', line: 'Kigali’s hills are lit and the camps on the plains have gone quiet.', tone: 'Night', align: 'left' },
};

export function heroLine(now?: Date) {
  const c = eatClock(now);
  return { ...c, sentence: `It’s ${c.time} in Nairobi. ${heroStates[c.state].line}` };
}
