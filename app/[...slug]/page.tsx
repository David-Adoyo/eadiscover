import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StubPage } from '@/components/pages/StubPage';
import { allStubPaths, resolveStub } from '@/lib/stubs';

export const dynamicParams = false;
export function generateStaticParams() { return allStubPaths().map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const stub = resolveStub((await params).slug);
  if (!stub) return {};
  return { title: stub.title.replace(/\*/g, ''), description: stub.intro.slice(0, 155), robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const stub = resolveStub((await params).slug);
  if (!stub) notFound();
  return <StubPage stub={stub} />;
}
