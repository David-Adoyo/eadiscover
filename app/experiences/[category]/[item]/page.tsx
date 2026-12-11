import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StubPage } from '@/components/pages/StubPage';
import { listings } from '@/lib/data';
import { resolveStub } from '@/lib/stubs';

export const dynamicParams = false;
export function generateStaticParams() { return listings.map((l) => ({ category: l.category, item: l.id })); }

export async function generateMetadata({ params }: { params: Promise<{ category: string; item: string }> }): Promise<Metadata> {
  const { category, item } = await params;
  const stub = resolveStub(['experiences', category, item]);
  return stub ? { title: stub.title.replace(/\*/g, ''), description: stub.intro.slice(0, 155), robots: { index: false, follow: true } } : {};
}

export default async function Page({ params }: { params: Promise<{ category: string; item: string }> }) {
  const { category, item } = await params;
  const stub = resolveStub(['experiences', category, item]);
  if (!stub) notFound();
  return <StubPage stub={stub} />;
}
