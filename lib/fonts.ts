import localFont from 'next/font/local';

// Self-hosted (PLAN 4.2): satu Inter + satu JetBrains Mono, subset latin. next/font menambah preload dan fallback yang disesuaikan ukurannya.
export const inter = localFont({
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'optional',
  preload: true,
  fallback: ['ui-sans-serif', 'system-ui', 'Arial'],
  adjustFontFallback: 'Arial',
});

export const mono = localFont({
  src: '../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jbmono',
  weight: '100 800',
  display: 'swap',
  preload: false,
  fallback: ['ui-monospace', 'Consolas', 'monospace'],
});
