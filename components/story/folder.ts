// Folder spreadsheet di hero, dalam kolom dan baris dinding sel (48 x 40).
// Dipakai keadaan 'folder' di states.ts dan SVG tanpa 3D di components/ui/FolderCells.tsx, supaya bentuknya sama persis.

// tab = tab dan dinding belakang (lebih gelap), body = sisi depan, lip = bibir depan, edge = tepi bawah, screen = tangkapan layar demo di dalamnya
export type FolderPart = 'body' | 'lip' | 'edge' | 'tab' | 'screen';

/** Kotak folder di dinding: kolom 6 sampai 41, baris 3 sampai 37. */
export const FOLDER = { c0: 6, c1: 41, r0: 3, r1: 37 } as const;
/** Baris pertama sisi depan: semua yang di atasnya mengintip dari dalam folder. */
const FRONT = FOLDER.r0 + 16;
/** Lekuk di tengah sisi depan, seperti potongan jempol di map: demo tengah jadi lebih terlihat. */
const NOTCH = { c0: FOLDER.c0 + 13, c1: FOLDER.c0 + 22 };
const frontRow = (c: number) => FRONT + (c >= NOTCH.c0 && c <= NOTCH.c1 ? 1 : 0);

/** Tiga tangkapan layar demo utama, menyembul dengan tinggi berbeda dan sedikit dikipas.
 *  a = miring dalam radian (positif = berlawanan jarum jam), z = kedalaman di 3D. Bagian bawahnya tertutup sisi depan folder. */
export const SCREEN_W = 11;
export const SCREEN_H = 13;
export const SCREENS = [
  { slug: 'sanctuary', c: FOLDER.c0 + 1, r: FOLDER.r0 + 5, a: 0.07, z: -1.05 },
  { slug: 'hrms', c: FOLDER.c0 + 12, r: FOLDER.r0 + 3, a: 0, z: -0.55 },
  { slug: 'pos-evo', c: FOLDER.c0 + 24, r: FOLDER.r0 + 4, a: -0.06, z: -0.85 },
] as const;

/** Gambar gabungan tiga tangkapan layar untuk 3D, dibuat scripts/folder-demos.mjs. */
export const FOLDER_DEMOS = '/story/folder-demos.webp';

/** Tangkapan layar mana yang menutupi sel ini, dan letak sel di gambarnya (0..1, dari kiri atas). */
export function folderScreen(c: number, r: number) {
  if (r >= frontRow(c)) return null;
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
  const f = frontRow(c);
  if (r < f - 1) return 'tab';
  // baris teratas sisi depan terang seperti bibir map, baris terbawah lebih gelap supaya terlihat tebal
  if (r === f - 1) return 'lip';
  return r === r1 ? 'edge' : 'body';
}
