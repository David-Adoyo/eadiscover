import Image from 'next/image';

export type ThumbData = { src: string; width: number; height: number };

/** Lightweight image for client components (menus): no manifest import, tone placeholder. */
export function Thumb({ data, sizes, className = '' }: { data: ThumbData; sizes: string; className?: string }) {
  return <Image src={data.src} width={data.width} height={data.height} alt="" sizes={sizes} quality={60} className={`h-full w-full object-cover ${className}`} />;
}
