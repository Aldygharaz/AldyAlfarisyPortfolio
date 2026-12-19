// Folder spreadsheet di hero, dalam kolom dan baris dinding sel (48 x 40).
// Dipakai keadaan 'folder' di states.ts dan SVG tanpa 3D di components/ui/FolderCells.tsx, supaya bentuknya sama persis.

// tab = tab dan dinding belakang (lebih gelap), body = sisi depan, lip = bibir depan, screen = tangkapan layar demo di dalamnya
export type FolderPart = 'body' | 'lip' | 'tab' | 'screen';

/** Kotak folder di dinding: kolom 6 sampai 41, baris 3 sampai 37. */
export const FOLDER = { c0: 6, c1: 41, r0: 3, r1: 37 } as const;
/** Baris pertama sisi depan: semua yang di atasnya mengintip dari dalam folder. */
const FRONT = FOLDER.r0 + 16;

/** Tiga tangkapan layar demo utama, menyembul dengan tinggi berbeda. Bagian bawahnya tertutup sisi depan folder. */
export const SCREEN_W = 11;
export const SCREEN_H = 13;
export const SCREENS = [
  { slug: 'sanctuary', c: FOLDER.c0 + 1, r: FOLDER.r0 + 5 },
  { slug: 'hrms', c: FOLDER.c0 + 12, r: FOLDER.r0 + 2 },
  { slug: 'pos-evo', c: FOLDER.c0 + 24, r: FOLDER.r0 + 4 },
] as const;

/** Gambar gabungan tiga tangkapan layar untuk 3D, dibuat scripts/folder-demos.mjs. */
export const FOLDER_DEMOS = '/story/folder-demos.webp';

/** Tangkapan layar mana yang menutupi sel ini, dan letak sel di gambarnya (0..1, dari kiri atas). */
export function folderScreen(c: number, r: number) {
  if (r >= FRONT) return null;
  for (let i = 0; i < SCREENS.length; i++) {
    const s = SCREENS[i];
    if (c >= s.c && c < s.c + SCREEN_W && r >= s.r && r < s.r + SCREEN_H) return { i, u: (c - s.c + 0.5) / SCREEN_W, v: (r - s.r + 0.5) / SCREEN_H };
  }
  return null;
}

export function folderPart(c: number, r: number): FolderPart | null {
  const { c0, c1, r0, r1 } = FOLDER;
  if (c < c0 || c > c1 || r < r0 || r > r1) return null;
  if (folderScreen(c, r)) return 'screen';
  // tab di kiri atas, lalu dinding belakang selebar folder
  if (r < r0 + 3) return c <= c0 + 10 ? 'tab' : null;
  if (r < FRONT - 1) return 'tab';
  // baris teratas sisi depan sedikit lebih terang, seperti bibir folder
  return r === FRONT - 1 ? 'lip' : 'body';
}
