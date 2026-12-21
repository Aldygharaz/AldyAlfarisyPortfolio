'use client';
import { FolderShot } from './FolderShot';
import { FOLDER, FOLDER_DEMOS, folderPart, SCREEN_H, SCREEN_W, SCREENS, type FolderPart } from '@/components/story/folder';

// Folder yang sama dengan keadaan 'folder' di 3D, sebagai SVG di HTML: tampil sebelum 3D siap dan tanpa 3D.
// Tiga tangkapan layar demo diambil dari satu gambar gabungan (public/story/folder-demos.webp).
const CW = 4;
const CH = 3;
const parts = ['tab', 'body', 'lip', 'edge'] as const;
type Drawn = (typeof parts)[number];
// Satu persegi per deret sel yang bersambung di satu baris, bukan satu per sel: HTML beranda tetap kecil
// (komponen klien, supaya path ini tidak ikut lagi di data React). Celah antarsel digambar pola GRID di atasnya.
const paths = Object.fromEntries(parts.map((p) => [p, ''])) as Record<Drawn, string>;
// front = semua bagian di depan tangkapan layar, untuk pola celah kedua
let front = '';
for (let r = FOLDER.r0; r <= FOLDER.r1; r++)
  for (let c = FOLDER.c0; c <= FOLDER.c1; ) {
    const p = folderPart(c, r) as FolderPart | null;
    let e = c;
    while (e + 1 <= FOLDER.c1 && folderPart(e + 1, r) === p) e++;
    if (p && p !== 'screen') {
      const run = `M${(c - FOLDER.c0) * CW} ${(r - FOLDER.r0) * CH}h${(e - c + 1) * CW}v${CH}h-${(e - c + 1) * CW}z`;
      paths[p] += run;
      if (p !== 'tab') front += run;
    }
    c = e + 1;
  }
const GAP = 0.18;
// warna sama dengan nada di states.ts: bibir 60% putih, badan 10% putih, tepi 20% gelap, dinding belakang 30% gelap
const FILL: Record<Drawn, string> = {
  tab: 'color-mix(in srgb, var(--cell) 70%, #000)',
  body: 'color-mix(in srgb, var(--cell) 90%, #fff)',
  lip: 'color-mix(in srgb, var(--cell) 40%, #fff)',
  edge: 'color-mix(in srgb, var(--cell) 80%, #000)',
};
const W = (FOLDER.c1 - FOLDER.c0 + 1) * CW;
const H = (FOLDER.r1 - FOLDER.r0 + 1) * CH;
// ukuran satu ubin di gambar gabungan, sama dengan scripts/folder-demos.mjs
const TILE_W = 440;
const TILE_H = 360;

export function FolderCells({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className={className}>
      <defs>
        <pattern id="folder-grid" width={CW} height={CH} patternUnits="userSpaceOnUse">
          <path d={`M${CW - GAP / 2} 0V${CH}M0 ${CH - GAP / 2}H${CW}`} stroke="var(--sky)" strokeWidth={GAP} />
        </pattern>
      </defs>
      <path d={paths.tab} fill={FILL.tab} />
      <path d={paths.tab} fill="url(#folder-grid)" />
      {SCREENS.map((s, i) => {
        const x = (s.c - FOLDER.c0) * CW;
        const y = (s.r - FOLDER.r0) * CH;
        const w = SCREEN_W * CW - 0.3;
        const h = SCREEN_H * CH - 0.3;
        // di SVG sumbu y ke bawah, jadi arah miringnya dibalik
        const deg = (-s.a * 180) / Math.PI;
        return (
          <g key={s.slug} transform={`rotate(${deg.toFixed(2)} ${x + w / 2} ${y + h / 2})`}>
            <rect x={x} y={y} width={w} height={h} fill="#fff" />
            <svg x={x} y={y} width={w} height={h} viewBox={`${i * TILE_W} 0 ${TILE_W} ${TILE_H}`} preserveAspectRatio="xMidYMin slice">
              <FolderShot href={FOLDER_DEMOS} width={TILE_W * SCREENS.length} height={TILE_H} />
            </svg>
            <rect x={x} y={y} width={w} height={h} fill="none" stroke="var(--line)" strokeWidth={0.4} />
          </g>
        );
      })}
      <path d={paths.body} fill={FILL.body} />
      <path d={paths.lip} fill={FILL.lip} />
      <path d={paths.edge} fill={FILL.edge} />
      <path d={front} fill="url(#folder-grid)" />
    </svg>
  );
}
