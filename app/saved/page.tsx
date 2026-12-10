import type { Metadata } from 'next';
import { SavedList } from './SavedList';
export const metadata: Metadata = { title: 'Saved', robots: { index: false } };
export default function SavedPage() {
  return (
    <div className="wrap min-h-[70svh] pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-display-md text-forest-900">Your <em>saved</em> list</h1>
      <p className="mt-3 max-w-xl text-stone-600">Saved on this device. Accounts that keep your list across devices are coming soon.</p>
      <SavedList />
    </div>
  );
}
