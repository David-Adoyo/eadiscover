import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { InterestForm } from '@/components/forms/InterestForm';
import { legalDocs, type LegalDoc } from '@/lib/legal';

/** "**Label:** rest" → bold label; anything else plain. */
function Rich({ text }: { text: string }) {
  const m = text.match(/^\*\*(.+?)\*\*\s?(.*)$/s);
  if (!m) return <>{text}</>;
  return <><strong className="font-semibold text-forest-900">{m[1]}</strong> {m[2]}</>;
}

/** Paragraphs, with runs of "- " lines grouped into one list. */
export function Body({ lines }: { lines: string[] }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]!.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i]!.startsWith('- ')) items.push(lines[i++]!.slice(2));
      i--;
      out.push(
        <ul key={i} className="space-y-2.5">
          {items.map((t) => <li key={t} className="relative pl-6 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-3 before:bg-ochre-700"><Rich text={t} /></li>)}
        </ul>,
      );
    } else out.push(<p key={i}><Rich text={lines[i]!} /></p>);
  }
  return <div className="space-y-4 text-[1.0625rem] leading-[1.7] text-charcoal-900">{out}</div>;
}

export function LegalDocView({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageIntro eyebrow="Policies and rules" title={doc.title} lede={doc.lede} />
      <div className="wrap pb-[clamp(4rem,10vw,8rem)]">
        <p className="caps border-y border-forest-900/10 py-4 text-[0.6875rem] tracking-[0.14em] text-stone-600">Last updated {doc.updated}</p>
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <nav aria-label="On this page" className="lg:col-span-3">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="caps text-[0.6875rem] tracking-[0.14em] text-stone-600">On this page</p>
              <ol className="mt-4 space-y-1 border-l border-forest-900/10">
                {doc.sections.map((s, i) => (
                  <li key={s.id}><a href={`#${s.id}`} className="-ml-px flex min-h-9 items-center gap-3 border-l border-transparent pl-4 text-[0.9375rem] text-stone-600 transition-colors hover:border-ochre-700 hover:text-forest-900"><span className="tabular-nums text-[0.75rem] text-ochre-700">{String(i + 1).padStart(2, '0')}</span>{s.h}</a></li>
                ))}
              </ol>
            </div>
          </nav>
          <article className="lg:col-span-8 lg:col-start-5">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t border-forest-900/10 py-10 first:border-t-0 first:pt-0">
                <p className="text-[0.75rem] font-semibold tabular-nums tracking-[0.14em] text-ochre-700">{String(i + 1).padStart(2, '0')}</p>
                <h2 id={`${s.id}-h`} className="mt-2 text-[1.5rem] font-semibold leading-tight text-forest-900 md:text-[1.75rem]">{s.h}</h2>
                <div className="mt-5"><Body lines={s.body} /></div>
              </section>
            ))}
          </article>
        </div>
      </div>

      <section aria-labelledby="more-h" className="section bg-sand-100">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="more-h" className="display text-display-md text-forest-900">More <em className="text-ochre-700">policies</em></h2>
            <ul className="mt-6">
              {legalDocs.filter((d) => d.slug !== doc.slug).map((d) => (
                <li key={d.slug} className="border-t border-forest-900/15"><Link href={`/legal/${d.slug}`} className="group flex min-h-14 items-center justify-between gap-4 text-forest-900"><span className="font-medium">{d.title}</span><span aria-hidden className="transition-transform group-hover:translate-x-1">→</span></Link></li>
              ))}
              <li className="border-t border-forest-900/15"><Link href="/trust" className="group flex min-h-14 items-center justify-between gap-4 text-forest-900"><span className="font-medium">Travel with confidence</span><span aria-hidden className="transition-transform group-hover:translate-x-1">→</span></Link></li>
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-[1.125rem] font-semibold text-forest-900">Questions about this page?</h3>
            <p className="mt-2 text-stone-600">Ask us anything, or make a data request. A person reads every message and replies by email.</p>
            <div className="mt-4"><InterestForm kind="enquiry" topic={`legal:${doc.slug}`} cta="Send" withName withMessage messageLabel="Your question or request" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
