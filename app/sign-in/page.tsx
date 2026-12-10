import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SignInForm } from './SignInForm';
import { Photo } from '@/components/ui/Photo';
import { getViewer, safeNext } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getViewer()) redirect(next);
  return (
    <section aria-labelledby="signin-title" className="pt-[var(--header-h)]">
      <div className="wrap grid items-center gap-10 py-[clamp(2rem,8svh,5rem)] lg:grid-cols-2">
        <div className="max-w-[30rem]">
          <p className="text-[0.9375rem] font-medium text-ochre-700">Your account</p>
          <h1 id="signin-title" className="display mt-3 text-display-lg text-forest-900">Sign in <em className="text-ochre-700">or join</em></h1>
          <p className="mt-4 text-lead text-stone-600">Keep your saved places on every device, follow your trip requests and, after you travel, share your best moment.</p>
          {sp.error === 'link' && <p role="alert" className="mt-5 rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">That sign-in link has expired or was opened in a different browser. Ask for a new one below.</p>}
          <div className="mt-8"><SignInForm next={next} /></div>
        </div>
        <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[var(--radius-panel)] lg:block"><Photo id="keMaraDawn" sizes="50vw" /></div>
      </div>
    </section>
  );
}
