import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { SampleBadge, Verification } from '@/components/ui/Badge';
import { SaveButton } from '@/components/ui/SaveButton';
import { SectionHead } from '@/components/ui/SectionHead';
import { categoryBySlug, listings } from '@/lib/data';
import { Carousel } from './Carousel';

export function Listings() {
  return (
    <section aria-labelledby="listings-title" className="section overflow-hidden">
      <div className="wrap">
        <SectionHead id="listings-title" eyebrow="Extraordinary experiences" title="Days you’ll *talk about for years*." intro="These are sample listings that show how experiences will appear. Real ones arrive as our first local partners are verified — with their own prices and details." />
      </div>
      <div className="mt-12 md:mt-16">
        <Carousel label="Sample experiences" count={listings.length}>
          {listings.map((l) => (
            <li key={l.id} className="group relative">
              <Link href={`/experiences/${l.category}/${l.id}`} className="block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-sand-200">
                  <Photo id={l.image} sizes="(min-width:1280px) 24vw, (min-width:1024px) 31vw, (min-width:640px) 46vw, 82vw" className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.04]" />
                  <SampleBadge className="absolute left-3 top-3" />
                </div>
                <div className="mt-4 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] group-hover:-translate-y-0.5">
                  <p className="text-[0.8125rem] text-stone-600">{l.place} · {categoryBySlug(l.category)?.name}</p>
                  <h3 className="display mt-1.5 text-[1.625rem] leading-[1.12] text-forest-900">{l.title}</h3>
                  <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.875rem]">
                    <div className="flex gap-1.5"><dt className="sr-only">Duration</dt><dd className="text-charcoal-900">{l.duration}</dd></div>
                    <div className="flex gap-1.5"><dt className="sr-only">Price</dt><dd className="text-stone-600">Price set by partner</dd></div>
                  </dl>
                  <div className="mt-3 flex items-center justify-between border-t border-forest-900/10 pt-3 text-[0.8125rem]">
                    <span className="text-stone-600">{l.provider}</span>
                    <Verification state={l.verification} />
                  </div>
                </div>
              </Link>
              <SaveButton id={l.id} label={l.title} className="absolute right-3 top-3" />
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
