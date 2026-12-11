import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LegalDocView } from '@/components/legal/LegalDocView';
import { legalBySlug, legalDocs } from '@/lib/legal';

export const dynamicParams = false;
export function generateStaticParams() { return legalDocs.map((d) => ({ doc: d.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = legalBySlug((await params).doc);
  return d ? { title: d.title, description: d.lede.slice(0, 155), alternates: { canonical: `/legal/${d.slug}` } } : {};
}

export default async function Page({ params }: { params: Promise<{ doc: string }> }) {
  const d = legalBySlug((await params).doc);
  if (!d) notFound();
  return <LegalDocView doc={d} />;
}
