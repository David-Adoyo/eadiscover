import { companyFacts, companyReady } from '@/config/site';

/** Who operates the site. Shows only published facts; never invents a value. */
export function CompanyDetails({ compact = false }: { compact?: boolean }) {
  const facts = companyFacts();
  if (compact) {
    const name = facts.find(([k]) => k === 'Operated by')?.[1];
    const no = facts.find(([k]) => k === 'Company number')?.[1];
    const addr = facts.find(([k]) => k === 'Registered office')?.[1];
    return name ? <p>East Africa Discover is operated by {name}{no ? `, company number ${no}` : ''}{addr ? `, ${addr}` : ''}.</p>
      : <p>Operating company details are being finalised and will be published here before online payment opens.</p>;
  }
  return (
    <section aria-labelledby="company" className="rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8">
      <h2 id="company" className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">Company details</h2>
      {facts.length > 0 && <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-[max-content_1fr]">{facts.map(([k, v]) => (
        <div key={k} className="contents"><dt className="text-[0.875rem] font-medium text-stone-600">{k}</dt><dd className="text-[0.9375rem] text-forest-900">{v}</dd></div>
      ))}</dl>}
      {!companyReady() && <p className="mt-4 text-[0.9375rem] text-stone-600">{facts.length ? 'The remaining registered details are' : 'The registered name, number and address of the operating company are'} being finalised. We will publish them here and in our terms before online payment opens. Until then, nothing is charged, and you can reach a person through the contact form.</p>}
    </section>
  );
}
