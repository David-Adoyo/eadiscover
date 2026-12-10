import type { Metadata } from 'next';
import Link from 'next/link';
import { SavedList } from './SavedList';
import { SavesSync } from '@/components/account/SavesSync';
import { getViewer } from '@/lib/auth';
export const metadata: Metadata = { title: 'Saved', robots: { index: false } };
export default async function SavedPage() {
  const v = await getViewer();
  return (
    <div className="wrap min-h-[70svh] pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-display-md text-forest-900">Your <em>saved</em> list</h1>
      {v ? <SavesSync /> : null}
      <p className="mt-3 max-w-xl text-stone-600">{v ? 'Kept in your account, on every device you sign in to.' : <>Saved on this device. <Link href="/sign-in?next=/saved" className="link-underline text-forest-900">Sign in</Link> to keep your list on every device.</>}</p>
      <SavedList />
    </div>
  );
}
