import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SITE } from '@/content/site';
import { archivo } from '@/lib/fonts';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.brand,
  authors: [{ name: SITE.person, url: SITE.url }],
  creator: SITE.person,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
};

// Tinggi cerita berbeda dengan dan tanpa 3D, jadi pilihannya dibuat sebelum paint supaya halaman tidak melompat.
// ?3d memaksa 3D menyala (mengalahkan reduced motion dan hemat data), ?no3d mematikannya.
const pick3d = `(function(){var q=new URLSearchParams(location.search),c=navigator.connection;if(!q.has('no3d')&&window.WebGL2RenderingContext&&(q.has('3d')||!(matchMedia('(prefers-reduced-motion: reduce)').matches||c&&c.saveData)))document.documentElement.classList.add('want-3d')})()`;

// Satu root layout. Bahasa per halaman ditandai lewat atribut lang di Shell,
// dan HTML /id ditulis ulang jadi <html lang="id"> setelah build (scripts/postbuild.mjs).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={archivo.variable}>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: pick3d }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
