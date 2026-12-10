import { ArtDirected } from '@/components/ui/Photo';
import { img, type ImageId } from '@/lib/images.generated';
import { heroLine, type HeroState } from '@/lib/eat';
import { markets } from '@/lib/data';
import { HeroSwitcher, type HeroSlide } from './HeroSwitcher';

/** The opening photograph, the same at every hour: a dhow sailing home off Zanzibar at sunset. */
const heroDhow = { image: 'xpDhow' as ImageId, position: '50% 50%', line: 'Off Zanzibar, a dhow sails home on the evening wind.' };
const marketPos: Partial<Record<string, string>> = { kenya: '50% 45%', tanzania: '50% 50%', zanzibar: '50% 50%', uganda: '50% 30%', rwanda: '50% 60%' };

const thumbOf = (id: ImageId) => { const i = img[id]; return { src: i.src, width: i.width, height: i.height }; };

/** Server half of the hero: builds the slides (Living Hero first, then each market) and their photographs. */
export function HeroStage({ now, force }: { now: Date; force?: HeroState }) {
  const line = heroLine(now);
  const slides: HeroSlide[] = [
    {
      key: 'now', chip: 'Now', word: 'East Africa', eyebrow: '', line: heroDhow.line, href: '/destinations', cta: 'Explore East Africa',
      image: <ArtDirected id={heroDhow.image} position={heroDhow.position} />, thumb: thumbOf(heroDhow.image),
    },
    ...markets.map((m) => ({
      key: m.slug, chip: m.name, word: m.name, eyebrow: `${m.label} · ${m.bestFor.join(', ')}`, line: m.line, href: m.href, cta: `Explore ${m.name}`,
      image: <ArtDirected id={m.image} priority={false} position={marketPos[m.slug]} />, thumb: thumbOf(m.image),
    })),
  ];
  return <HeroSwitcher slides={slides} initialTime={line.time} frozen={!!force} />;
}
