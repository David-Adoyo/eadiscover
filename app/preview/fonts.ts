import localFont from 'next/font/local';

/** Fonts used only by the design previews (all SIL Open Font Licence; see ./fonts). */
export const fraunces = localFont({
  src: [{ path: './fonts/fraunces-latin-opsz-normal.woff2', style: 'normal' }, { path: './fonts/fraunces-latin-opsz-italic.woff2', style: 'italic' }],
  variable: '--font-fraunces', weight: '100 900', display: 'swap', preload: false,
});
export const caveat = localFont({ src: './fonts/caveat-latin-500-normal.woff2', variable: '--font-caveat', weight: '500', display: 'swap', preload: false });
export const bricolage = localFont({ src: './fonts/bricolage-grotesque-latin-wght-normal.woff2', variable: '--font-bricolage', weight: '200 800', display: 'swap', preload: false });
export const archivo = localFont({ src: './fonts/archivo-latin-wdth-normal.woff2', variable: '--font-archivo', weight: '100 900', display: 'swap', preload: false });
