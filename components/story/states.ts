import grid from '@/content/portrait-cells.json';
import { C } from '@/lib/tokens';
import { FOLDER, folderPart, folderScreen, SCREEN_H, SCREEN_W, SCREENS } from './folder';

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
export const PAGE = { cols: 32, rows: 60 };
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
const LINE = rgb(C.line);
const MARK = rgb(C.mark);
const INK = rgb(C.ink);

// ---------- teks di sel ----------
const NEAT = ['1,240', '86', '312', '2,075', '48', '990', '15', '7,310', '624', '1,008', '57', '430', '9', '3,562', '271', '104', '18', '845', '6,090', '33', '1,716', '520', '72', '4,405', '160', '2,318', '61', '397'];
const MESSY = ['#REF!', '#N/A', 'paid?', '=SUM(B2:B9)', 'copy (2)', '1240', 'ask again', 'final_v3', '12 Mar', '??', '1.240,0', 'see below', 'TOTAL', 'x', '3/4/25', 'old'];
const HEADS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].slice(0, 18);
export const LABELS = [...NEAT, ...MESSY, ...HEADS];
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
  mess: number;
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
      mess: bad
        ? NEAT.length + (rnd[2] < 0.6 ? 0 : 1)
        : rnd[3] < 0.45
          ? NEAT.length + 2 + Math.floor(rnd[4] * (MESSY.length - 2))
          : rnd[3] < 0.8
            ? num
            : BLANK,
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

/** 'app' = dashboard POS di kalimat ketiga, 'folder' = tiga tangkapan layar demo di dalam folder hero. Sisanya momen penting tiap demo utama. */
export type TexId = 'app' | 'folder' | 'sanctuary' | 'hrms' | 'pos-evo';
export interface StateInfo {
  tex?: TexId;
  /** ukuran satu sel di gambar */
  uv: [number, number];
}

// Sel berangkat sebagai satu gelombang yang rapi. Acaknya kecil saja, supaya tidak terlihat pecah.
const wallDelay = (k: Cell) => ((k.c + k.r) / (COLS + ROWS)) * 0.95 + k.rnd[7] * 0.05;
const wave = (k: Cell) => (k.c / COLS) * 0.95 + k.rnd[7] * 0.05;
// dari tengah folder ke luar: dipakai satu kali, saat folder di hero meledak jadi sheet
const burst = (k: Cell) => clamp01(Math.hypot((k.c - 23.5) / 24, (k.r - 23.5) / 20) * 0.85 + k.rnd[7] * 0.1);
const FOLDER_MID = { x: 0, y: (ROWS - 1) / 2 - (FOLDER.r0 + FOLDER.r1) / 2 };

// --- dasar yang dipakai beberapa keadaan ---
const screen = (k: Cell): Partial<Look> => ({ tex: 1, line: 0, ink: 0, sx: 1.002, sy: 1.002, u: (k.c + 0.5) / COLS, v: 1 - (k.r + 0.5) / ROWS, delay: wallDelay(k) });

const sheet = (k: Cell): Partial<Look> => {
  const head = k.r === 0 || k.c === 0;
  return {
    color: head ? HEAD : PAPER,
    text: k.r === 0 ? (k.c > 0 && k.c <= HEADS.length ? NEAT.length + MESSY.length + k.c - 1 : BLANK) : k.rnd[5] < 0.72 ? k.num : BLANK,
    ink: 0.42,
    depth: 0.12,
    delay: wave(k),
  };
};

const messy = (k: Cell, much = 1): Partial<Look> => {
  // sebagian kecil sel miring, sisanya hampir rata: berantakan, tapi masih terbaca sebagai sheet
  const j = (k.rnd[1] < 0.2 ? 0.6 : 0.1) * much;
  const r = k.rnd;
  return {
    x: k.x + (r[1] - 0.5) * 1.6 * j,
    y: k.y + (r[2] - 0.5) * 1.3 * j,
    z: r[3] * r[3] * 5.5 * j,
    rx: (r[4] - 0.5) * 1.5 * j,
    ry: (r[5] - 0.5) * 1.3 * j,
    rz: (r[6] - 0.5) * 0.9 * j,
    color: k.bad ? MARK : PAPER,
    text: k.mess,
    ink: 0.8,
    delay: burst(k),
  };
};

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
  // Hero: satu folder spreadsheet. Sel di luar bentuknya menunggu di dalam folder, jadi semua sel keluar dari sana.
  // gambarnya public/story/folder-demos.webp: tiga tangkapan layar berjajar, dibuat scripts/folder-demos.mjs
  folder: {
    tex: 'folder',
    uv: [1 / (SCREENS.length * SCREEN_W), 1 / SCREEN_H],
    make: (k) => {
      const part = folderPart(k.c, k.r);
      if (!part) return { x: FOLDER_MID.x, y: FOLDER_MID.y, z: -1, sx: 0, sy: 0, depth: 0.1, color: BLUE, text: BLANK, delay: burst(k) };
      const shot = part === 'screen' && folderScreen(k.c, k.r);
      if (shot) {
        // satu bidang utuh yang dimiringkan di sekitar pusatnya, bukan tiap sel sendiri
        const s = SCREENS[shot.i];
        const cx = (s.c + (SCREEN_W - 1) / 2 - (COLS - 1) / 2) * CELL_W;
        const cy = (ROWS - 1) / 2 - (s.r + (SCREEN_H - 1) / 2);
        const dx = k.x - cx;
        const dy = k.y - cy;
        const cos = Math.cos(s.a);
        const sin = Math.sin(s.a);
        return {
          x: cx + dx * cos - dy * sin,
          y: cy + dx * sin + dy * cos,
          rz: s.a,
          z: s.z,
          depth: 0.3,
          tex: 1,
          line: 0,
          ink: 0,
          text: BLANK,
          sx: 1.002,
          sy: 1.002,
          u: (shot.i + shot.u) / SCREENS.length,
          v: 1 - shot.v,
          delay: burst(k),
        };
      }
      const tone = part === 'lip' ? 0.6 : part === 'body' ? 0.1 : part === 'edge' ? -0.2 : -0.3;
      const color: RGB = tone >= 0 ? [mix(BLUE[0], 1, tone), mix(BLUE[1], 1, tone), mix(BLUE[2], 1, tone)] : [BLUE[0] * (1 + tone), BLUE[1] * (1 + tone), BLUE[2] * (1 + tone * 0.75)];
      // dinding belakang sedikit ke belakang, supaya folder terlihat punya isi
      if (part === 'tab') return { z: -1.6, depth: 0.8, color, text: BLANK, line: 0.4, sx: 1.002, sy: 1.002, delay: burst(k) };
      return { z: 0, depth: 2.4, color, text: BLANK, line: part === 'lip' ? 0.5 : 0.3, sx: 1.002, sy: 1.002, delay: burst(k) };
    },
  },
  messy: { uv: uvScreen, make: (k) => ({ ...messy(k), sx: 0.97, sy: 0.97 }) },
  sheet: { uv: uvScreen, make: sheet },

  pos: { tex: 'app', uv: uvScreen, make: screen },

  // ---------- tiga demo utama: "-in" = layar demo utuh yang sedikit miring, lalu mendarat rata ----------
  'sanctuary-in': { tex: 'sanctuary', uv: uvScreen, make: screen },
  sanctuary: { tex: 'sanctuary', uv: uvScreen, make: screen },
  'hrms-in': { tex: 'hrms', uv: uvScreen, make: screen },
  hrms: { tex: 'hrms', uv: uvScreen, make: screen },
  'pos-evo-in': { tex: 'pos-evo', uv: uvScreen, make: screen },
  'pos-evo': { tex: 'pos-evo', uv: uvScreen, make: screen },

  // ---------- cara kerja ----------
  // seperempat sel, dua kali lebih besar, supaya isinya terbaca dari jauh
  sample: {
    uv: uvScreen,
    make: (k) => {
      // sheet contoh yang Anda kirim: angka biasa, kata error hanya ada di kalimat pertama
      const m = { ...messy(k, 0.6), text: k.rnd[5] < 0.55 ? k.num : BLANK, ink: 0.6 };
      if (k.c % 2 || k.r % 2) return { ...m, sx: 0, sy: 0, z: -1 };
      return { ...m, x: (m.x ?? 0) + CELL_W / 2, y: (m.y ?? 0) - 0.5, sx: 1.94, sy: 1.94, depth: 0.7, delay: wallDelay(k) };
    },
  },
  spec: {
    uv: uvScreen,
    make: (k) => {
      const c = k.i % PAGE.cols;
      const r = Math.floor(k.i / PAGE.cols);
      const para = Math.floor(r / 10);
      const len = r % 10 === 8 ? 14 : 22 + Math.floor(rand(r, 3) * 5);
      const title = r >= 4 && r < 7 && c >= 3 && c < 20;
      const words = r > 9 && r < 56 && r % 2 === 0 && r % 10 !== 0 && c >= 3 && c < 3 + len && rand(c + r * 40, 2) > 0.12;
      return {
        x: (c - (PAGE.cols - 1) / 2) * CELL_W,
        y: (PAGE.rows - 1) / 2 - r,
        color: title ? BLUE : words ? LINE : PAPER,
        z: title ? 1 : 0,
        depth: 0.8,
        text: BLANK,
        line: title || words ? 0 : 0.25,
        sx: 1.002,
        sy: 1.002,
        delay: (r / PAGE.rows) * 0.85 + para * 0.01,
      };
    },
  },
  build: {
    uv: uvScreen,
    make: (k) => {
      const done = k.c / COLS + (k.rnd[1] - 0.5) * 0.35 < 0.55;
      // bagian yang belum jadi: sel kosong di tempatnya, tidak beterbangan
      return done ? { ...app(k), delay: wave(k) } : { color: PAPER, text: BLANK, line: 0.5, sx: 0.86, sy: 0.86, delay: wave(k) };
    },
  },
  done: { uv: uvScreen, make: (k) => ({ ...app(k), delay: (k.c / COLS) * 0.8 }) },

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
