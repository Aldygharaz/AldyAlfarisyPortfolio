import grid from '@/content/portrait-cells.json';
import { C } from '@/lib/tokens';

/*
 * Isi tiap keadaan dinding. Satu sel = 5 baris data (lihat shaders.ts):
 *   0 posisi xyz, tebal   1 putaran xyz, pakai gambar?   2 warna rgb, bayangan
 *   3 teks, kuat teks, kuat garis, lebar   4 titik gambar uv, tinggi, giliran berangkat
 */
export const { cols: COLS, rows: ROWS } = grid;
export const N = COLS * ROWS;
export const CELL_W = 4 / 3;
export const WALL_W = COLS * CELL_W;
export const ROW_COUNT = 5;
const STRIP = { cols: 160, rows: 12 };
const RELIEF = 5.2;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type RGB = readonly [number, number, number];
export const rgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// sel aksen memakai biru langit, bukan biru tombol
const BLUE = rgb(C.cell);
const PAPER = rgb(C.paper);
const HEAD = rgb(C.head);
const MARK = rgb(C.mark);
const INK = rgb(C.ink);

// ---------- teks di sel ----------
const NEAT = ['1,240', '86', '312', '2,075', '48', '990', '15', '7,310', '624', '1,008', '57', '430', '9', '3,562', '271', '104', '18', '845', '6,090', '33', '1,716', '520', '72', '4,405', '160', '2,318', '61', '397'];
const HEADS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].slice(0, 18);
export const LABELS = [...NEAT, ...HEADS];
const BLANK = 63;

// ---------- sel ----------
interface Cell {
  i: number;
  c: number;
  r: number;
  x: number;
  y: number;
  h: number;
  tone: number;
  shade: number;
  near: number;
  bad: boolean;
  rnd: number[];
  num: number;
}

function buildCells(): Cell[] {
  const height = (r: number, c: number) => {
    const v = grid.h[r]?.[c];
    return v === undefined || v === '.' ? 0 : Number(v) / 9;
  };
  return Array.from({ length: N }, (_, i) => {
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    const h = height(r, c);
    // bayangan jatuh ke kanan bawah, dihitung sekali dari peta tinggi
    let shade = 0;
    for (let k = 1; k <= 5; k++) shade = Math.max(shade, clamp01(((height(r - k, c - k) - h) * RELIEF - k * 0.75) / 1.6));
    const rnd = Array.from({ length: 8 }, (_, k) => rand(i + 1, k + 1));
    const bad = rnd[0] < 0.07;
    const num = Math.floor(rnd[6] * NEAT.length);
    return {
      i,
      c,
      r,
      x: (c - (COLS - 1) / 2) * CELL_W,
      y: (ROWS - 1) / 2 - r,
      h,
      tone: h ? Number(grid.t[r][c]) / 9 : 0,
      shade,
      near: clamp01(1.25 - Math.hypot((c - COLS / 2) / (COLS * 0.5), (r - ROWS * 0.55) / (ROWS * 0.62)) * 1.2),
      bad,
      rnd,
      num,
    };
  });
}

/** Apa yang digambar satu sel di satu keadaan. Yang tidak diisi memakai nilai dinding rapi. */
interface Look {
  x: number;
  y: number;
  z: number;
  depth: number;
  rx: number;
  ry: number;
  rz: number;
  tex: 0 | 1;
  color: RGB;
  shade: number;
  text: number;
  ink: number;
  line: number;
  sx: number;
  sy: number;
  u: number;
  v: number;
  delay: number;
}

/** 'app' = dashboard POS sebelum demo pertama. Sisanya momen penting tiap demo utama. */
export type TexId = 'app' | 'sanctuary' | 'hrms' | 'pos-evo';
export interface StateInfo {
  tex?: TexId;
  /** ukuran satu sel di gambar */
  uv: [number, number];
}

// Sel berangkat sebagai satu gelombang yang rapi. Acaknya kecil saja, supaya tidak terlihat pecah.
const wallDelay = (k: Cell) => ((k.c + k.r) / (COLS + ROWS)) * 0.95 + k.rnd[7] * 0.05;
const wave = (k: Cell) => (k.c / COLS) * 0.95 + k.rnd[7] * 0.05;

// --- dasar yang dipakai beberapa keadaan ---
const screen = (k: Cell): Partial<Look> => ({ tex: 1, line: 0, ink: 0, sx: 1.002, sy: 1.002, u: (k.c + 0.5) / COLS, v: 1 - (k.r + 0.5) / ROWS, delay: wallDelay(k) });

/** Aplikasi dari sel: bilah samping, kepala, kartu, dan diagram batang yang benar-benar menonjol. */
const BARS = [5, 9, 7, 13, 11, 16, 14, 19];
const app = (k: Cell): Partial<Look> => {
  const { c, r } = k;
  if (c < 8) return { color: r > 4 && r < 24 && r % 4 < 1 && c > 1 && c < 6 ? PAPER : INK, text: BLANK, line: 0, z: 0.4, depth: 1 };
  if (r < 4) return { color: HEAD, text: BLANK, line: 0.4 };
  if (r > 5 && r < 12 && c > 9 && c < 46 && (c - 10) % 12 < 11) return { color: (c - 10) % 12 < 2 ? BLUE : HEAD, text: (c - 10) % 12 === 4 && r === 8 ? k.num : BLANK, ink: 0.9, line: 0.3, z: 1, depth: 1.2 };
  const b = Math.floor((c - 11) / 4);
  if (c >= 11 && b < BARS.length && (c - 11) % 4 < 3 && r >= 37 - BARS[b] && r < 37) return { color: b === BARS.length - 1 ? MARK : BLUE, text: BLANK, line: 0.6, z: 2 + BARS[b] * 0.22, depth: 3 + BARS[b] * 0.22 };
  return { color: PAPER, text: BLANK, line: 0.5 };
};

type Make = (k: Cell) => Partial<Look>;
const uvScreen: [number, number] = [1 / COLS, 1 / ROWS];

const DEFS = {
  pos: { tex: 'app', uv: uvScreen, make: screen },

  // ---------- tiga demo utama: "-in" = layar demo utuh yang sedikit miring, lalu mendarat rata ----------
  'sanctuary-in': { tex: 'sanctuary', uv: uvScreen, make: screen },
  sanctuary: { tex: 'sanctuary', uv: uvScreen, make: screen },
  'hrms-in': { tex: 'hrms', uv: uvScreen, make: screen },
  hrms: { tex: 'hrms', uv: uvScreen, make: screen },
  'pos-evo-in': { tex: 'pos-evo', uv: uvScreen, make: screen },
  'pos-evo': { tex: 'pos-evo', uv: uvScreen, make: screen },

  // ---------- penutup ----------
  // About memakai foto asli: dinding mengecil di tempatnya, lalu tumbuh lagi jadi baris di kontak
  about: { uv: uvScreen, make: (k) => ({ ...app(k), sx: 0, sy: 0, depth: 0.1, text: BLANK, delay: wave(k) }) },
  // satu baris panjang yang berakhir di sel email
  strip: {
    uv: uvScreen,
    make: (k) => {
      const c = k.i % STRIP.cols;
      const r = Math.floor(k.i / STRIP.cols);
      return { x: (c + 0.5) * CELL_W, y: (STRIP.rows - 1) / 2 - r, depth: 0.1, text: k.rnd[5] < 0.6 ? k.num : BLANK, ink: 0.42, delay: c / STRIP.cols };
    },
  },
  one: {
    uv: uvScreen,
    make: (k) => {
      const c = k.i % STRIP.cols;
      const r = Math.floor(k.i / STRIP.cols);
      return { x: 2 + (c / STRIP.cols) * 40, y: ((STRIP.rows - 1) / 2 - r) * 0.8, z: -0.5, depth: 0.1, text: BLANK, sx: 1, sy: 0.8, delay: c / STRIP.cols };
    },
  },
} satisfies Record<string, StateInfo & { make: Make }>;

export type StateId = keyof typeof DEFS;
export const STATE_IDS = Object.keys(DEFS) as StateId[];
export const INDEX = Object.fromEntries(STATE_IDS.map((id, i) => [id, i])) as Record<StateId, number>;
export const INFO: Record<StateId, StateInfo> = DEFS;

/** Data semua keadaan. Dibuat bertahap supaya tidak menahan sentuhan. */
export async function buildStates(breathe: () => Promise<void>): Promise<Float32Array<ArrayBuffer>> {
  const cells = buildCells();
  const data = new Float32Array(N * ROW_COUNT * STATE_IDS.length * 4);
  for (let s = 0; s < STATE_IDS.length; s++) {
    const make: Make = DEFS[STATE_IDS[s]].make;
    for (const k of cells) {
      const l: Look = {
        x: k.x, y: k.y, z: 0, depth: 0.34, rx: 0, ry: 0, rz: 0, tex: 0, color: PAPER, shade: 0, text: BLANK, ink: 1, line: 1, sx: 1, sy: 1, u: 0, v: 0, delay: 0,
        ...make(k),
      };
      const put = (row: number, a: number, b: number, c: number, d: number) => data.set([a, b, c, d], ((s * ROW_COUNT + row) * N + k.i) * 4);
      put(0, l.x, l.y, l.z, l.depth);
      put(1, l.rx, l.ry, l.rz, l.tex);
      put(2, l.color[0], l.color[1], l.color[2], l.shade);
      put(3, l.text, l.ink, l.line, l.sx);
      put(4, l.u, l.v, l.sy, clamp01(l.delay));
    }
    if (s % 4 === 3) await breathe();
  }
  return data;
}
