import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RevealObserver } from '@/components/ui/RevealObserver';
import { Announcer } from '@/components/ui/Announcer';
import { TalkPanel } from '@/components/layout/TalkPanel';
import { SearchLauncher } from '@/components/search/SearchLauncher';
import { PageTransition } from '@/components/ui/PageTransition';
import { site } from '@/config/site';
import { img } from '@/lib/images.generated';
import { categories, markets } from '@/lib/data';

const thumbs = Object.fromEntries([
  ...markets.map((m) => { const i = img[m.image]; const p = 'portrait' in i && i.portrait ? i.portrait : i; return [m.slug, { src: p.src, width: p.width, height: p.height }]; }),
  ...categories.map((c) => { const i = img[c.image]; return [c.slug, { src: i.src, width: i.width, height: i.height }]; }),
]);

// Accent: Instrument Serif italic, for the single lower-case word a title may turn on.
const serif = localFont({
  variable: '--font-instrument',
  display: 'swap',
  preload: true, // used in every hero title; a late swap re-wraps the title (layout shift)
  src: [
    { path: './fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
  ],
  adjustFontFallback: 'Times New Roman',
});
// Titles: Archivo, set in expanded capitals (subset to Latin, weights 500–800, widths 100–125%).
const archivo = localFont({ variable: '--font-archivo', display: 'swap', preload: true, src: [{ path: './fonts/archivo-latin-sub.woff2', weight: '500 800', style: 'normal' }], adjustFontFallback: 'Arial' });
const inter = localFont({ variable: '--font-inter', display: 'swap', src: [{ path: './fonts/inter-latin-wght.woff2', weight: '100 900', style: 'normal' }], adjustFontFallback: 'Arial' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Kenya, Tanzania, Zanzibar, Uganda & Rwanda`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', images: [{ url: '/images/hero/golden/elephants-golden-grass-silhouettes.jpg', width: 2000, height: 1125 }] },
  twitter: { card: 'summary_large_image' },
  manifest: '/manifest.webmanifest',
  formatDetection: { telephone: false },
  category: 'travel',
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined } } : {}),
};
export const viewport: Viewport = { themeColor: '#201B16', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${serif.variable} ${archivo.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Header thumbs={thumbs} />
        <main id="main" tabIndex={-1} className="outline-none"><PageTransition>{children}</PageTransition></main>
        <Footer />
        <RevealObserver />
        <Announcer />
        <TalkPanel thumbs={thumbs} />
        <SearchLauncher />
        {/* Vercel Web Analytics: cookieless page views, only on Vercel. Script served by Vercel once Analytics is enabled. */}
        {process.env.VERCEL && <script defer src="/_vercel/insights/script.js" />}
      </body>
    </html>
  );
}
