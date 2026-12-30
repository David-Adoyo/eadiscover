import Link from 'next/link';
import { LogoStacked } from '@/components/brand/Logo';
import { InterestForm } from '@/components/forms/InterestForm';
import { categories, markets } from '@/lib/data';
import { isPlaceholder, site, companyFacts } from '@/config/site';
import { CurrencySelect } from './CurrencySelect';

const cols = [
  { title: 'Destinations', links: [{ label: 'Explore East Africa', href: '/destinations' }, ...markets.map((m) => ({ label: m.label, href: m.href }))] },
  { title: 'Experiences', links: [...categories.slice(0, 7).map((c) => ({ label: c.name, href: `/experiences/${c.slug}` })), { label: 'Seasons', href: '/seasons' }] },
  { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Local experts', href: '/experts' }, { label: 'Contact', href: '/contact' }, { label: 'Become a partner', href: '/partners' }, { label: 'Travel with confidence', href: '/trust' }, { label: 'Responsible travel', href: '/responsible-travel' }, { label: 'Stories', href: '/stories' }, { label: 'FAQs', href: '/faqs' }] },
];
const legal = [
  { label: 'Terms', href: '/legal/terms' }, { label: 'Privacy', href: '/legal/privacy' }, { label: 'Cookies', href: '/legal/cookies' },
  { label: 'Cancellation & refunds', href: '/legal/cancellation' }, { label: 'Partner terms', href: '/legal/partner-terms' }, { label: 'House rules', href: '/legal/house-rules' }, { label: 'Photo credits', href: '/credits' },
];

export function Footer() {
  const email = site.company.contactEmail;
  const wa = site.company.whatsappNumber;
  const socials = Object.entries(site.social).filter(([, v]) => !isPlaceholder(v));
  return (
    <footer data-chrome className="mt-3 bg-sand-200 text-forest-900">
      <div className="wrap pb-8 pt-16 md:pt-20">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <LogoStacked className="h-24 w-auto md:h-28" />
            <h2 className="display mt-6 max-w-[16ch] text-[2.25rem] leading-[1]">New journeys and the best seasons, now and then.</h2>
            <div className="mt-6 max-w-md"><InterestForm kind="newsletter" topic="newsletter:footer" cta="Join us" /></div>
            <div className="mt-6 space-y-1 text-[0.875rem] text-stone-600">
              {!isPlaceholder(email) ? <a className="link-underline block" href={`mailto:${email}`}>{email}</a> : null}
              {!isPlaceholder(wa) ? <a className="link-underline block" href={`https://wa.me/${wa.replace(/\D/g, '')}`}>WhatsApp {wa}</a> : null}
            </div>
            {socials.length > 0 && (
              <ul className="mt-4 flex gap-4 text-[0.875rem]">{socials.map(([k, v]) => <li key={k}><a className="link-underline capitalize" href={v}>{k}</a></li>)}</ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
            {cols.map((c) => (
              <div key={c.title}>
                <h2 className="text-[0.9375rem] font-semibold">{c.title}</h2>
                <ul className="mt-3">
                  {c.links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="flex min-h-9 items-center text-[0.875rem] text-stone-600 transition-colors hover:text-forest-900"><span className="link-underline">{l.label}</span></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-4 border-t border-forest-900/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-5 gap-y-0 text-[0.8125rem] text-stone-600">
            {legal.map((l) => <li key={l.href}><Link href={l.href} className="link-underline inline-flex min-h-11 items-center hover:text-forest-900">{l.label}</Link></li>)}
          </ul>
          <div className="flex flex-wrap items-center gap-5">
            <CurrencySelect />
            <p className="text-[0.8125rem] text-stone-600">© {new Date().getFullYear()} {isPlaceholder(site.company.legalName) ? site.name : site.company.legalName}{companyFacts().filter(([k]) => k === 'Company number' || k === 'Registered office').map(([k, v]) => ` · ${k === 'Company number' ? `Company no. ${v}` : v}`).join('')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
