import { FolderShot } from './FolderShot';
import { FOLDER, FOLDER_DEMOS, folderPart, SCREEN_H, SCREEN_W, SCREENS, type FolderPart } from '@/components/story/folder';

// Folder yang sama dengan keadaan 'folder' di 3D, sebagai SVG di HTML: tampil sebelum 3D siap dan tanpa 3D.
// Tiga tangkapan layar demo diambil dari satu gambar gabungan (public/story/folder-demos.webp).
const CW = 4;
const CH = 3;
const parts = ['tab', 'body', 'lip'] as const;
const paths = Object.fromEntries(parts.map((p) => [p, ''])) as Record<(typeof parts)[number], string>;
for (let r = FOLDER.r0; r <= FOLDER.r1; r++)
  for (let c = FOLDER.c0; c <= FOLDER.c1; c++) {
    const p = folderPart(c, r) as FolderPart | null;
    if (p && p !== 'screen') paths[p] += `M${(c - FOLDER.c0) * CW} ${(r - FOLDER.r0) * CH}h3.7v2.7h-3.7z`;
  }
const FILL = {
  tab: 'color-mix(in srgb, var(--cell) 70%, var(--ink))',
  body: 'var(--cell)',
  lip: 'color-mix(in srgb, var(--cell) 65%, #fff)',
};
const W = (FOLDER.c1 - FOLDER.c0 + 1) * CW;
const H = (FOLDER.r1 - FOLDER.r0 + 1) * CH;
// ukuran satu ubin di gambar gabungan, sama dengan scripts/folder-demos.mjs
const TILE_W = 440;
const TILE_H = 360;

export function FolderCells({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className={className}>
      <path d={paths.tab} fill={FILL.tab} />
      {SCREENS.map((s, i) => {
        const x = (s.c - FOLDER.c0) * CW;
        const y = (s.r - FOLDER.r0) * CH;
        const w = SCREEN_W * CW - 0.3;
        const h = SCREEN_H * CH - 0.3;
        return (
          <g key={s.slug}>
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
    </svg>
  );
}
