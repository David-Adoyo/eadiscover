import Image, { getImageProps } from 'next/image';
import { img, type ImageId } from '@/lib/images.generated';

type Props = {
  id: ImageId;
  sizes: string;
  className?: string;
  priority?: boolean;
  alt?: string; // override when the page context needs different wording; '' for decorative
  usePortrait?: boolean; // use the art-directed portrait crop
  position?: string;
  quality?: number;
};

/** Every photograph goes through here: local file, blur-up placeholder, correct sizes. */
export function Photo({ id, sizes, className = '', priority, alt, usePortrait, position, quality }: Props) {
  const im = img[id];
  const p = 'portrait' in im && usePortrait ? im.portrait : null;
  const src = p ?? im;
  return (
    <Image
      src={src.src}
      width={src.width}
      height={src.height}
      alt={alt ?? im.alt}
      sizes={sizes}
      quality={quality ?? (priority ? 70 : 80)}
      priority={priority}
      placeholder="blur"
      blurDataURL={im.blurDataURL}
      className={`h-full w-full object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

/** Art-directed <picture>: portrait crop below 768px, landscape above. Used for the LCP hero. */
export function ArtDirected({ id, desktopId, className = '', alt, position, priority = true }: { id: ImageId; desktopId?: ImageId; className?: string; alt?: string; position?: string; priority?: boolean }) {
  const im = img[desktopId ?? id];
  const mi = img[id];
  const common = { alt: alt ?? im.alt, quality: priority ? 75 : 80, priority };
  const { props: desk } = getImageProps({ ...common, src: im.src, width: im.width, height: im.height, sizes: '100vw' });
  const mob = 'portrait' in mi && mi.portrait
    ? getImageProps({ ...common, quality: 70, src: mi.portrait.src, width: mi.portrait.width, height: mi.portrait.height, sizes: '100vw' }).props
    : null;
  return (
    <picture>
      {mob && <source media="(max-width: 767px)" srcSet={mob.srcSet} sizes="100vw" />}
      <source media="(min-width: 768px)" srcSet={desk.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...desk} className={`h-full w-full object-cover ${className}`} style={{ ...desk.style, objectPosition: position, backgroundImage: `url(${im.blurDataURL})`, backgroundSize: 'cover' }} fetchPriority={priority ? 'high' : undefined} loading={priority ? undefined : 'lazy'} />
    </picture>
  );
}
