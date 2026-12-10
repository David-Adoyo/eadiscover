/**
 * East Africa Discover logo — owner-supplied artwork (Dec 2026), traced to vector and
 * recoloured to the site palette: gold map (ochre gradient), forest silhouettes,
 * ochre "EAST AFRICA". Files live in /public/brand; `-on-dark` versions swap the
 * silhouettes and lettering to ivory and light ochre for dark backgrounds.
 * Served as <img> files (not inline SVG) so the detailed paths stay out of every page's HTML.
 */
type Props = { className?: string; tone?: 'light' | 'dark'; alt?: string };

/** Horizontal lockup: map emblem beside "EAST AFRICA / DISCOVER". Header and menus. */
export function Logo({ className = 'h-10 w-auto', tone = 'light', alt = 'East Africa Discover' }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tone === 'dark' ? '/brand/logo-lockup-on-dark.svg' : '/brand/logo-lockup.svg'} alt={alt} width={666} height={122} className={className} decoding="async" />;
}

/** Stacked logo: emblem above the wordmark, as supplied. Footer and large placements. */
export function LogoStacked({ className = 'h-28 w-auto', tone = 'light', alt = 'East Africa Discover' }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tone === 'dark' ? '/brand/logo-stacked-on-dark.svg' : '/brand/logo-stacked.svg'} alt={alt} width={534} height={365} className={className} loading="lazy" decoding="async" />;
}

/** The map emblem on its own. */
export function Symbol({ className = 'h-10 w-10', tone = 'light', alt = '' }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tone === 'dark' ? '/brand/mark-on-dark.svg' : '/brand/mark.svg'} alt={alt} width={239} height={240} className={className} loading="lazy" decoding="async" />;
}
