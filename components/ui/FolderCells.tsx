import { FOLDER, folderPart, type FolderPart } from '@/components/story/folder';

// Folder yang sama dengan keadaan 'folder' di 3D, sebagai SVG di HTML: tanpa unduhan, dan tampil sebelum 3D siap.
const CW = 4;
const CH = 3;
const parts: FolderPart[] = ['tab', 'body', 'lip', 'paper'];
const paths = Object.fromEntries(parts.map((p) => [p, ''])) as Record<FolderPart, string>;
for (let r = FOLDER.r0; r <= FOLDER.r1; r++)
  for (let c = FOLDER.c0; c <= FOLDER.c1; c++) {
    const p = folderPart(c, r);
    if (p) paths[p] += `M${(c - FOLDER.c0) * CW} ${(r - FOLDER.r0) * CH}h3.7v2.7h-3.7z`;
  }
const FILL: Record<FolderPart, string> = {
  tab: 'color-mix(in srgb, var(--cell) 70%, var(--ink))',
  body: 'var(--cell)',
  lip: 'color-mix(in srgb, var(--cell) 65%, #fff)',
  paper: '#fff',
};
const W = (FOLDER.c1 - FOLDER.c0 + 1) * CW;
const H = (FOLDER.r1 - FOLDER.r0 + 1) * CH;

export function FolderCells({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className={className}>
      {parts.map((p) => (
        <path key={p} d={paths[p]} fill={FILL[p]} {...(p === 'paper' && { stroke: 'var(--line)', strokeWidth: 0.3 })} />
      ))}
    </svg>
  );
}
