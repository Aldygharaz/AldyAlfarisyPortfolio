import localFont from 'next/font/local';

// Satu keluarga untuk semua teks. Sumbu lebarnya (62 sampai 125) dipakai sebagai motif, lihat DESIGN.md.
export const archivo = localFont({
  src: '../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  display: 'swap',
  preload: true,
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});
