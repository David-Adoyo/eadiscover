import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArtDirected } from '@/components/ui/Photo';
import { WordReveal } from '@/components/ui/WordReveal';
import type { ImageId } from '@/lib/images.generated';

type Crumb = { label: string; href?: string };

/**
 * Full-screen opening for guide and destination pages, matching the homepage: the photograph
 * fills the screen, the header floats over it, and the title is set on the image.
 */
export function CinemaHero({ id, title, lede, image, position, crumbs, eyebrow, action, children }: {
  id: string; title: string; lede: string; image: ImageId; position?: string; crumbs: Crumb[]; eyebrow?: string; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} data-dark-hero className="on-dark relative isolate flex h-[92svh] min-h-[36rem] flex-col overflow-hidden bg-forest-950 text-ivory-50 md:h-[100svh] md:min-h-[40rem]">
      <div className="absolute inset-0 -z-10 animate-hero-drift"><ArtDirected id={image} position={position} positionDesktopOnly /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(10,22,19,0.55)_0%,rgba(10,22,19,0)_24%,rgba(10,22,19,0)_45%,rgba(10,22,19,0.55)_72%,rgba(10,22,19,0.88)_100%)]" />

      <div className="wrap hero-copy mt-auto pb-[clamp(1.75rem,5svh,3.5rem)]">
        <nav aria-label="Breadcrumb" className="text-[0.8125rem] text-ivory-50/80">
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href} className="link-underline hover:text-ivory-50">{c.label}</Link> : <span aria-current="page" className="text-ivory-50">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="mt-6 text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-ivory-50/80">{eyebrow}</p>}
        <WordReveal id={id} text={title} className={`display max-w-[14ch] text-[clamp(3.5rem,0.9rem+9.5vw,12rem)] leading-[0.86] tracking-[-0.03em] [&_em]:text-ochre-200 ${eyebrow ? 'mt-3' : 'mt-5'}`} />
        <div className="mt-5 flex flex-col gap-5 md:mt-7 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[44ch] text-[1.0625rem] leading-snug text-ivory-50/90 md:text-[1.25rem]">{lede}</p>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
