// Tools yang mengorbit di hero (PLAN 6.6). Hanya tools yang benar-benar dipakai di proyek Bos.
// kind 'text' = badge teks. Produk Microsoft dan Google selalu 'text' (aturan brand mereka).
// Proyek open-source boleh 'logo' setelah SVG resminya ditaruh di public/logos/ (belum ada, jadi sementara 'text').

export interface StackItem {
  name: string;
  kind: 'logo' | 'text';
  logo?: string;
  /** tampil di HP (maksimal 6) */
  mobile: boolean;
}

export const STACK: readonly StackItem[] = [
  { name: 'React', kind: 'text', mobile: true },
  { name: 'Next.js', kind: 'text', mobile: true },
  { name: 'TypeScript', kind: 'text', mobile: true },
  { name: 'Tailwind CSS', kind: 'text', mobile: false },
  { name: 'three.js', kind: 'text', mobile: false },
  { name: 'Google Apps Script', kind: 'text', mobile: false },
  { name: 'Google Sheets', kind: 'text', mobile: true },
  { name: 'Excel', kind: 'text', mobile: true },
  { name: 'Power BI', kind: 'text', mobile: false },
  { name: 'SQLite', kind: 'text', mobile: true },
  { name: 'Blender', kind: 'text', mobile: false },
  { name: 'Remotion', kind: 'text', mobile: false },
];
