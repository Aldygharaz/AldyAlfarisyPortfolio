import { CanvasTexture, SRGBColorSpace } from 'three';
import { C } from '@/lib/tokens';

function tex(canvas: HTMLCanvasElement) {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

/** Path siluet sama dengan components/ui/Silhouette.tsx (viewBox 400x560). */
export const SILHOUETTE_PATH =
  'M200 40c40 0 68 32 68 76 0 30-12 54-30 66l-4 22c58 10 104 40 122 92 10 30 14 70 16 114l2 150H28l2-150c2-44 6-84 16-114 18-52 64-82 122-92l-4-22c-18-12-30-36-30-66 0-44 28-76 66-76z';

/** Siluet placeholder Bos: isi gelap, rim light biru, bagian bawah memudar. */
export function silhouetteTexture() {
  const [c, g] = canvas(400, 560);
  const p = new Path2D(SILHOUETTE_PATH);
  const fill = g.createLinearGradient(0, 0, 0, 560);
  fill.addColorStop(0, '#1b2c4e');
  fill.addColorStop(1, '#0b1527');
  g.fillStyle = fill;
  g.fill(p);
  const rim = g.createLinearGradient(0, 0, 400, 0);
  rim.addColorStop(0, C.accent);
  rim.addColorStop(0.3, 'rgba(79,209,255,0.15)');
  rim.addColorStop(0.7, 'rgba(47,107,255,0.15)');
  rim.addColorStop(1, C.primary);
  g.lineWidth = 5;
  g.strokeStyle = rim;
  g.stroke(p);
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, 420, 0, 560);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fade;
  g.fillRect(0, 420, 400, 140);
  return tex(c);
}

/** Lengan placeholder: lengan baju + telapak terbuka, memanjang ke kiri dari titik bahu (kanan kanvas). */
export function armTexture() {
  const [c, g] = canvas(320, 96);
  g.fillStyle = '#16264a';
  g.strokeStyle = C.accent;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(70, 26, 250, 44, 22);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(52, 46, 40, 26, 0, 0, Math.PI * 2);
  g.fillStyle = '#1e3157';
  g.fill();
  g.stroke();
  return tex(c);
}

export function radialTexture(color: string, inner = 0.0) {
  const [c, g] = canvas(128, 128);
  const r = g.createRadialGradient(64, 64, 64 * inner, 64, 64, 64);
  r.addColorStop(0, color);
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return tex(c);
}

/** Badge teks tech stack. Mengembalikan tekstur dan rasio lebar/tinggi. */
export function badgeTexture(label: string) {
  const [m, mg] = canvas(8, 8);
  void m;
  mg.font = '600 40px ui-monospace, Consolas, monospace';
  const w = Math.ceil(mg.measureText(label).width) + 56;
  const [c, g] = canvas(w, 76);
  g.fillStyle = 'rgba(13,22,40,0.92)';
  g.strokeStyle = 'rgba(79,209,255,0.75)';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(2, 2, w - 4, 72, 18);
  g.fill();
  g.stroke();
  g.fillStyle = C.text;
  g.font = '600 40px ui-monospace, Consolas, monospace';
  g.textBaseline = 'middle';
  g.fillText(label, 28, 40);
  return { texture: tex(c), aspect: w / 76 };
}

export const TILE_VARIANTS = [
  { text: '1,240.00', bg: C.surface, fg: C.text },
  { text: '#REF!', bg: C.surface, fg: '#ff7a7a' },
  { text: '=SUM(B2:B9', bg: C.surface2, fg: C.muted },
  { text: 'Qty 12', bg: C.surface, fg: C.text },
  { text: '#N/A', bg: C.warn, fg: '#2a2006' },
] as const;

/** Sel spreadsheet: garis sel + isi. */
export function tileTexture(v: (typeof TILE_VARIANTS)[number]) {
  const [c, g] = canvas(256, 154);
  g.fillStyle = v.bg;
  g.fillRect(0, 0, 256, 154);
  g.strokeStyle = v.bg === C.warn ? 'rgba(0,0,0,0.25)' : C.grid;
  g.lineWidth = 4;
  g.strokeRect(2, 2, 252, 150);
  g.beginPath();
  g.moveTo(0, 50);
  g.lineTo(256, 50);
  g.moveTo(86, 0);
  g.lineTo(86, 50);
  g.stroke();
  g.fillStyle = v.fg;
  g.font = '600 34px ui-monospace, Consolas, monospace';
  g.textBaseline = 'middle';
  g.fillText(v.text, 18, 102);
  g.fillStyle = v.bg === C.warn ? 'rgba(0,0,0,0.4)' : C.muted;
  g.font = '500 22px ui-monospace, Consolas, monospace';
  g.fillText('A', 36, 26);
  g.fillText('B', 160, 26);
  return tex(c);
}
