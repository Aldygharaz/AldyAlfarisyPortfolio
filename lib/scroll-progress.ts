import { clamp01, sceneState } from './scene-state';

// Keyframe per bagian (PLAN 6.1): offset tiap <section data-act> diukur saat load, resize,
// dan setelah font siap, lalu dipetakan ke nilai u yang tetap. Kamera tidak melompat walau tinggi bagian berbeda.
const SECTION_U: Record<string, number> = {
  hero: 0,
  levelup: 0.14,
  work: 0.45,
  how: 0.66,
  about: 0.74,
  proof: 0.84,
  contact: 0.9,
};

let keys: { y: number; u: number }[] = [];

export function measure() {
  const vh = window.innerHeight;
  const next: { y: number; u: number }[] = [];
  for (const [id, u] of Object.entries(SECTION_U)) {
    const el = document.getElementById(id);
    if (!el) continue;
    next.push({ y: el.getBoundingClientRect().top + window.scrollY, u });
  }
  const end = Math.max(0, document.documentElement.scrollHeight - vh);
  next.push({ y: end, u: 1 });
  next.sort((a, b) => a.y - b.y);
  keys = next;
  update();
}

export function progressAt(y: number) {
  if (keys.length < 2) return 0;
  if (y <= keys[0].y) return keys[0].u;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (y <= b.y) return a.u + (b.u - a.u) * clamp01((y - a.y) / Math.max(1, b.y - a.y));
  }
  return 1;
}

function update() {
  sceneState.target = progressAt(window.scrollY);
  sceneState.idle = 0;
}

export function startScrollProgress() {
  measure();
  const onScroll = () => update();
  const onResize = () => measure();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  document.fonts?.ready.then(measure).catch(() => {});
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    ro.disconnect();
  };
}
