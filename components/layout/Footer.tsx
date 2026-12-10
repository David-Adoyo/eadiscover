import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { categories, markets } from '@/lib/data';
import { isPlaceholder, site } from '@/config/site';
import { CurrencySelect } from './CurrencySelect';

const cols = [
  { title: 'Destinations', links: [{ label: 'Explore East Africa', href: '/destinations' }, ...markets.map((m) => ({ label: m.label, href: m.href }))] },
  { title: 'Experiences', links: [...categories.slice(0, 7).map((c) => ({ label: c.name, href: `/experiences/${c.slug}` })), { label: 'Seasons', href: '/seasons' }] },
  { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Local experts', href: '/experts' }, { label: 'Become a partner', href: '/partners' }, { label: 'Travel with confidence', href: '/trust' }, { label: 'Responsible travel', href: '/responsible-travel' }, { label: 'Stories', href: '/stories' }, { label: 'FAQs', href: '/faqs' }] },
];
const legal = [
  { label: 'Terms', href: '/legal/terms' }, { label: 'Privacy', href: '/legal/privacy' }, { label: 'Cookies', href: '/legal/cookies' },
  { label: 'Cancellation & refunds', href: '/legal/cancellation' }, { label: 'Partner terms', href: '/legal/partner-terms' }, { label: 'Photo credits', href: '/credits' },
];

export function Footer() {
  const email = site.company.contactEmail;
  const wa = site.company.whatsappNumber;
  const socials = Object.entries(site.social).filter(([, v]) => !isPlaceholder(v));
  return (
    <footer className="on-dark relative overflow-hidden bg-forest-950 text-ivory-50">
      <div className="wrap pb-10 pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo className="text-ivory-50" />
            <p className="display mt-8 max-w-sm text-[2rem] leading-[1.1] text-ivory-50/95">The best of East Africa, <em className="text-ochre-400">with the people who know it.</em></p>
            <div className="mt-8 space-y-2 text-[0.9375rem] text-ivory-50/75">
              {!isPlaceholder(email) ? <a className="link-underline block" href={`mailto:${email}`}>{email}</a> : null}
              {!isPlaceholder(wa) ? <a className="link-underline block" href={`https://wa.me/${wa.replace(/\D/g, '')}`}>WhatsApp {wa}</a> : null}
              {(isPlaceholder(email) || isPlaceholder(wa)) && <Link className="link-underline inline-flex min-h-11 items-center" href="/contact">Contact us →</Link>}
            </div>
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-4 text-[0.875rem]">{socials.map(([k, v]) => <li key={k}><a className="link-underline capitalize" href={v}>{k}</a></li>)}</ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            {cols.map((c) => (
              <div key={c.title}>
                <h2 className="eyebrow text-ochre-500">{c.title}</h2>
                <ul className="mt-5 space-y-0.5">
                  {c.links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="group flex min-h-10 items-center gap-2 text-[0.9375rem] text-ivory-50/80 transition-colors hover:text-ivory-50"><span className="link-underline">{l.label}</span></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-6 border-t border-ivory-50/15 pt-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[0.8125rem] text-ivory-50/70">
            {legal.map((l) => <li key={l.href}><Link href={l.href} className="link-underline inline-flex min-h-11 items-center">{l.label}</Link></li>)}
          </ul>
          <div className="flex flex-wrap items-center gap-6">
            <CurrencySelect />
            <p className="text-[0.8125rem] text-ivory-50/70">© {new Date().getFullYear()} {isPlaceholder(site.company.legalName) ? site.name : site.company.legalName}</p>
          </div>
        </div>
      </div>
      <p aria-hidden className="display pointer-events-none select-none whitespace-nowrap px-[var(--gutter)] pb-4 text-[clamp(4rem,15vw,16rem)] leading-[0.8] text-ivory-50/[0.06]">East Africa <em>Discover</em></p>
    </footer>
  );
}
