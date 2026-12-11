import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SITE } from '@/content/site';
import { inter, mono } from '@/lib/fonts';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.brandLong,
  authors: [{ name: SITE.person, url: SITE.url }],
  creator: SITE.person,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#060B16',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

// Satu root layout. Bahasa per halaman ditandai lewat atribut lang di Shell,
// dan /id menyetel <html lang="id"> sebelum paint (app/id/layout.tsx).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-bg text-text antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
