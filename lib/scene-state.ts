// Status bersama antara DOM dan scene 3D. Sengaja objek biasa (bukan React state):
// dibaca di useFrame tanpa memicu re-render (PLAN 6.1, 13).
export const sceneState = {
  /** progres cerita 0..1 yang dituju (dari scroll) */
  target: 0,
  /** progres cerita setelah damping, dipakai semua animasi */
  u: 0,
  /** slug demo yang sedang di-hover/fokus/tap */
  active: null as string | null,
  /** posisi kursor ternormalisasi -1..1 (desktop) */
  pointer: { x: 0, y: 0 },
  /** detik sejak scroll terakhir, untuk kamera melayang */
  idle: 0,
};

export function clamp01(x: number) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
export function smoothstep(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Jadwal babak (PLAN 4.1) sebagai fungsi dari u. */
export const acts = {
  reach: (u: number) => smoothstep(0.0, 0.1, u),
  cardsOut: (u: number) => smoothstep(0.04, 0.14, u),
  bosFade: (u: number) => 1 - smoothstep(0.15, 0.21, u),
  orbitFade: (u: number) => 1 - smoothstep(0.14, 0.2, u),
  messy: (u: number) => smoothstep(0.08, 0.2, u),
  lock: (u: number) => smoothstep(0.29, 0.4, u),
  rise: (u: number) => smoothstep(0.38, 0.5, u),
  land: (u: number) => smoothstep(0.42, 0.55, u),
  lastTile: (u: number) => smoothstep(0.9, 0.985, u),
};
