import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';

const options: { href: string; tag: string; title: string; text: string; img: ImageId }[] = [
  { href: '/preview/a', tag: 'A', title: 'Safari journal', text: 'A travel magazine in print: big off-centre photographs, handwritten field notes, warm paper and red earth.', img: 'zbJambianiDhow' },
  { href: '/preview/b', tag: 'B', title: 'Cinematic', text: 'Dark, full-screen and slow. Each chapter of the journey slides over the last like scenes in a film.', img: 'zebras' },
  { href: '/preview/c', tag: 'C', title: 'Bright & bold', text: 'Light and colourful: savannah gold, ocean teal and forest green, big rounded cards, easy to use.', img: 'keDiani' },
];

export default function PreviewIndex() {
  return (
    <div className="min-h-svh bg-[#f5f1ea] px-5 py-14 font-sans text-[#1d2422] md:px-10 md:py-20">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-[#8a5a2b]">Private · for review</p>
      <h1 className="mt-3 max-w-[22ch] text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.02em]">Three directions for East Africa Discover</h1>
      <p className="mt-4 max-w-[60ch] text-[1.0625rem] text-[#4a4f4c]">Each preview shows the homepage’s first screen and one section, using our real photos and words. Open each on your phone too. Pick one, or mix them: “A’s photos with C’s colours”.</p>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {options.map((o) => (
          <li key={o.href}>
            <Link href={o.href} className="group block overflow-hidden rounded-[18px] bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="relative aspect-[4/3] overflow-hidden"><Photo id={o.img} sizes="(min-width:768px) 33vw, 100vw" className="transition duration-700 group-hover:scale-[1.03]" /></div>
              <div className="p-5">
                <p className="text-[0.8125rem] font-semibold text-[#8a5a2b]">Direction {o.tag}</p>
                <h2 className="mt-1 text-[1.375rem] font-semibold">{o.title}</h2>
                <p className="mt-2 text-[#4a4f4c]">{o.text}</p>
                <span className="mt-4 inline-block font-medium underline underline-offset-4">Open preview →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
