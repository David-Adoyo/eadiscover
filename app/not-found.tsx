import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import { markets } from '@/lib/data';

export default function NotFound() {
  return (
    <section className="on-dark relative isolate flex min-h-[100svh] items-end overflow-hidden text-ivory-50">
      <div className="absolute inset-0 -z-10"><Photo id="serengetiGold" sizes="100vw" priority /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-forest-950/20" />
      <div className="wrap pb-16 pt-32">
        <p className="eyebrow text-ivory-50/85">404 · Off the map</p>
        <h1 className="display mt-4 max-w-[16ch] text-display-lg font-light">This trail <em>doesn’t go anywhere</em>.</h1>
        <p className="mt-5 max-w-md text-lead text-ivory-50/85">The page may have moved. Try a search, or start from somewhere you love.</p>
        <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/search" variant="light" arrow>Search</ButtonLink><ButtonLink href="/" variant="outline-light">Home</ButtonLink></div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">{markets.map((m) => <li key={m.slug}><Link className="link-underline inline-flex min-h-11 items-center" href={m.href}>{m.label}</Link></li>)}</ul>
      </div>
    </section>
  );
}
