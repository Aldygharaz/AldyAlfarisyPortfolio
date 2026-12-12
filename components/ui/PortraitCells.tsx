import grid from '@/content/portrait-cells.json';

// Versi datar dari sosok di hero: satu path per tingkat terang supaya HTML tetap kecil.
const CELL_W = 4;
const CELL_H = 3;
const paths = Array.from({ length: 10 }, (_, level) =>
  grid.t
    .flatMap((row, r) => [...row].map((v, c) => (v === String(level) ? `M${c * CELL_W} ${r * CELL_H}h3.7v2.7h-3.7z` : '')))
    .join(''),
);

/** Placeholder foto Aldy (PLAN 12 #3). Foto asli masuk lewat scripts/portrait-cells.mjs. */
export function PortraitCells({ title, className }: { title: string; className?: string }) {
  return (
    <svg viewBox="0 0 192 120" role="img" aria-label={title} className={className} preserveAspectRatio="xMidYMin slice">
      {paths.map((d, i) => d && <path key={i} d={d} fill={`color-mix(in srgb, #fff ${Math.round(38 + i * 6.9)}%, var(--blue))`} />)}
    </svg>
  );
}
