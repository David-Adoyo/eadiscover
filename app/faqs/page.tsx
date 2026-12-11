import type { Metadata } from 'next';
import { Accordion, PageIntro } from '@/components/help/Accordion';
import { InterestForm } from '@/components/forms/InterestForm';
import { faqGroups } from '@/lib/help';

export const metadata: Metadata = { title: 'Questions, answered', description: 'How planning, booking, payments, partner verification and your data work on East Africa Discover, in plain language.', alternates: { canonical: '/faqs' } };

const jsonLd = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqGroups.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

export default function FaqsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <PageIntro eyebrow="FAQs" title={<>Questions, <em>answered</em></>} lede="How planning, booking, payments and partner checks work today, in plain language. Where something isn’t live yet, we say so." />
      <nav aria-label="FAQ topics" className="wrap -mt-4 mb-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        {faqGroups.map((g) => <a key={g.id} href={`#${g.id}`} className="press shrink-0 rounded-full border border-forest-900/15 px-4 py-2 text-[0.9375rem] font-medium text-forest-900 hover:bg-forest-900/[0.04]">{g.title}</a>)}
      </nav>
      {faqGroups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-28 py-12 md:py-16">
          <div className="wrap grid gap-8 lg:grid-cols-12">
            <h2 id={`${g.id}-h`} className="display text-display-md text-forest-900 lg:col-span-4">{g.title}</h2>
            <div className="lg:col-span-8"><Accordion items={g.items} /></div>
          </div>
        </section>
      ))}
      <section aria-labelledby="ask-h" className="section bg-sand-100">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="ask-h" className="display text-display-md text-forest-900">Still <em className="text-ochre-700">wondering?</em></h2>
            <p className="mt-4 max-w-[44ch] text-stone-600">Ask us anything. A person replies by email.</p>
          </div>
          <div className="lg:col-span-7"><InterestForm kind="enquiry" topic="faq-question" cta="Ask a question" withMessage messageLabel="Your question" /></div>
        </div>
      </section>
    </>
  );
}
