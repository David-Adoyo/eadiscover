import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArtDirected } from '@/components/ui/Photo';
import { WordReveal } from '@/components/ui/WordReveal';
import type { ImageId } from '@/lib/images.generated';

import { JsonLd, breadcrumbLd, type Crumb } from '@/lib/seo';

/**
 * Full-screen opening for guide and destination pages, matching the homepage: the photograph
 * fills the screen, the header floats over it, and the title is set on the image.
 */
export function CinemaHero({ id, title, lede, image, position, crumbs, eyebrow, action, children }: {
  id: string; title: string; lede: string; image: ImageId; position?: string; crumbs: Crumb[]; eyebrow?: string; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <>
    <JsonLd data={breadcrumbLd(crumbs)} />
    <section aria-labelledby={id} data-dark-hero style={{ ['--bar' as string]: 'clamp(2.25rem, 5svh, 3.5rem)' }} className="letterbox on-dark relative isolate flex h-[92svh] min-h-[36rem] flex-col overflow-hidden bg-forest-950 text-ivory-50 md:h-[100svh] md:min-h-[40rem]">
      <div className="absolute inset-0 -z-10 animate-hero-drift"><ArtDirected id={image} position={position} positionDesktopOnly /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_70%_at_50%_40%,rgba(11,15,14,0)_40%,rgba(11,15,14,0.45)_100%),linear-gradient(to_bottom,rgba(11,15,14,0.5)_0%,rgba(11,15,14,0)_26%,rgba(11,15,14,0)_44%,rgba(11,15,14,0.6)_72%,rgba(11,15,14,0.92)_100%)]" />

      <div className="wrap hero-copy mt-auto pb-[calc(var(--bar)+clamp(1.25rem,3.5svh,2.75rem))]">
        <nav aria-label="Breadcrumb" className="caps text-[0.625rem] tracking-[0.2em] text-ivory-50/80">
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href} className="link-underline hover:text-ivory-50">{c.label}</Link> : <span aria-current="page" className="text-ivory-50">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="caps mt-6 text-[0.625rem] tracking-[0.3em] text-ochre-200 md:text-[0.6875rem]">{eyebrow}</p>}
        <WordReveal id={id} text={title} className={`display title-cine max-w-[14ch] text-[clamp(2.4rem,0.5rem+7.6vw,9.5rem)] leading-[0.86] [&_em]:text-ochre-200 ${eyebrow ? 'mt-4' : 'mt-5'}`} />
        <div className="mt-5 flex flex-col gap-5 md:mt-7 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[44ch] text-[1.0625rem] leading-snug text-ivory-50/90 md:text-[1.25rem]">{lede}</p>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </section>
    </>
  );
}
