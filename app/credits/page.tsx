import type { Metadata } from 'next';
import { img } from '@/lib/images.generated';
export const metadata: Metadata = { title: 'Photo credits', description: 'Who took each photograph on East Africa Discover, where it was taken and the licence it is used under.', alternates: { canonical: '/credits' } };
export default function Credits() {
  const rows = Object.entries(img);
  return (
    <div className="wrap pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-display-md text-forest-900">Photo <em>credits</em></h1>
      <p className="mt-3 max-w-2xl text-stone-600">With thanks to the photographers whose work appears on this site. Unsplash images are used under the Unsplash License.</p>
      <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(([k, v]) => (
          <li key={k} className="border-b border-forest-900/12 py-4 text-[0.9375rem]">
            <p className="text-forest-900">{v.alt}</p>
            <p className="mt-1 text-[0.8125rem] text-stone-600">{v.credit}{v.ref.startsWith('http') ? <> · <a className="link-underline" href={v.ref} rel="noopener">Unsplash</a></> : ' · Supplied by East Africa Discover'}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
