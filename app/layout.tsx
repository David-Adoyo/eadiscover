import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RevealObserver } from '@/components/ui/RevealObserver';
import { Announcer } from '@/components/ui/Announcer';
import { TalkPanel } from '@/components/layout/TalkPanel';
import { site } from '@/config/site';
import { img } from '@/lib/images.generated';
import { categories, markets } from '@/lib/data';

const thumbs = Object.fromEntries([
  ...markets.map((m) => { const i = img[m.image]; const p = 'portrait' in i && i.portrait ? i.portrait : i; return [m.slug, { src: p.src, width: p.width, height: p.height }]; }),
  ...categories.map((c) => { const i = img[c.image]; return [c.slug, { src: i.src, width: i.width, height: i.height }]; }),
]);

const cormorant = localFont({
  variable: '--font-cormorant',
  display: 'swap',
  preload: false,
  src: [
    { path: './fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  adjustFontFallback: 'Times New Roman',
});
const tight = localFont({ variable: '--font-tight', display: 'swap', preload: true, src: [{ path: './fonts/inter-tight-latin-wght.woff2', weight: '100 900', style: 'normal' }], adjustFontFallback: 'Arial' });
const inter = localFont({ variable: '--font-inter', display: 'swap', src: [{ path: './fonts/inter-latin-wght.woff2', weight: '100 900', style: 'normal' }], adjustFontFallback: 'Arial' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Kenya, Tanzania, Zanzibar, Uganda & Rwanda`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', images: [{ url: '/images/hero/golden/elephants-golden-grass-silhouettes.jpg', width: 2000, height: 1125 }] },
  twitter: { card: 'summary_large_image' },
  manifest: '/manifest.webmanifest',
};
export const viewport: Viewport = { themeColor: '#F3EEE5', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${cormorant.variable} ${tight.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Header thumbs={thumbs} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <RevealObserver />
        <Announcer />
        <TalkPanel thumbs={thumbs} />
      </body>
    </html>
  );
}
