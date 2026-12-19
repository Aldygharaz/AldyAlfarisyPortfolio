// Folder spreadsheet di hero, dalam kolom dan baris dinding sel (48 x 40).
// Dipakai keadaan 'folder' di states.ts dan SVG tanpa 3D di components/ui/FolderCells.tsx, supaya bentuknya sama persis.

// tab = tab dan dinding belakang (lebih gelap), body = sisi depan (lebih terang), lip = bibir depan, paper = lembar sheet di dalamnya
export type FolderPart = 'body' | 'lip' | 'tab' | 'paper';

/** Kotak folder di dinding: kolom 6 sampai 41, baris 10 sampai 37. */
export const FOLDER = { c0: 6, c1: 41, r0: 10, r1: 37 } as const;

export function folderPart(c: number, r: number): FolderPart | null {
  const { c0, c1, r0, r1 } = FOLDER;
  if (c < c0 || c > c1 || r < r0 || r > r1) return null;
  // tab di kiri atas, lalu dinding belakang selebar folder
  if (r < r0 + 2) return c <= c0 + 11 ? 'tab' : null;
  if (r < r0 + 5) {
    // lembar sheet yang mengintip dari dalam, di depan dinding belakang
    if (c >= c0 + 3 && c <= c1 - 3 && r >= r0 + 3) return 'paper';
    if (c >= c0 + 4 && c <= c1 - 6 && r === r0 + 2) return 'paper';
    return 'tab';
  }
  // baris teratas badan sedikit lebih terang, seperti bibir folder
  return r === r0 + 5 ? 'lip' : 'body';
}
