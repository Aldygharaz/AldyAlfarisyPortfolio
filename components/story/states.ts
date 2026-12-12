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
export const PHONE = { cols: 26, rows: 73 };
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
const tint = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const BLUE = rgb(C.blue);
const DEEP = rgb(C.blueDeep);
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
  /** tempat sel ini di layar HP; urutan kolom dipertahankan supaya dinding mengalir, bukan teracak */
  pc: number;
  pr: number;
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
    const order = c * ROWS + r;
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
      pc: Math.floor(order / PHONE.rows),
      pr: order % PHONE.rows,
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

export type TexId = 'pos-evo' | 'accounting' | 'hrms' | 'sanctuary' | 'crm' | 'lms' | 'kavana';
export interface StateInfo {
  tex?: TexId;
  /** ukuran satu sel di gambar */
  uv: [number, number];
}

const wallDelay = (k: Cell) => ((k.c + k.r) / (COLS + ROWS)) * 0.9 + k.rnd[7] * 0.1;

// --- dasar yang dipakai beberapa keadaan ---
const screen = (k: Cell): Partial<Look> => ({ tex: 1, line: 0, ink: 0, sx: 1.002, sy: 1.002, u: (k.c + 0.5) / COLS, v: 1 - (k.r + 0.5) / ROWS, delay: wallDelay(k) });

const PHONE_W = PHONE.cols * CELL_W;
const phone = (k: Cell): Partial<Look> => {
  if (k.pc >= PHONE.cols) return { x: 0, y: 0, z: -2, sx: 0, sy: 0 };
  const edge = k.pc === 0 || k.pc === PHONE.cols - 1 || k.pr === 0 || k.pr === PHONE.rows - 1;
  return {
    x: (k.pc + 0.5) * CELL_W - PHONE_W / 2,
    y: PHONE.rows / 2 - 0.5 - k.pr,
    z: edge ? 0.5 : 0,
    depth: 1.4,
    tex: edge ? 0 : 1,
    color: edge ? INK : PAPER,
    line: 0,
    ink: 0,
    sx: 1.002,
    sy: 1.002,
    u: (k.pc - 0.5) / (PHONE.cols - 2),
    v: 1 - (k.pr - 0.5) / (PHONE.rows - 2),
    delay: (k.pr / PHONE.rows) * 0.7 + k.rnd[7] * 0.3,
  };
};

const sheet = (k: Cell): Partial<Look> => {
  const head = k.r === 0 || k.c === 0;
  return {
    color: head ? HEAD : PAPER,
    text: k.r === 0 ? (k.c > 0 && k.c <= HEADS.length ? NEAT.length + MESSY.length + k.c - 1 : BLANK) : k.rnd[5] < 0.72 ? k.num : BLANK,
    ink: 0.42,
    depth: 0.12,
    delay: (k.c / COLS) * 0.85 + k.rnd[7] * 0.15,
  };
};

const messy = (k: Cell, much = 1): Partial<Look> => {
  const j = (k.rnd[1] < 0.28 ? 1 : 0.12) * much;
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
    delay: r[7],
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

const isSeven = (c: number, r: number) => {
  if (r >= 6 && r < 13 && c >= 12 && c < 37) return true;
  const left = 30 - (r - 13) * 0.62;
  return r >= 13 && r < 35 && c >= left - 1 && c < left + 6.5;
};

type Make = (k: Cell) => Partial<Look>;
const uvScreen: [number, number] = [1 / COLS, 1 / ROWS];
const uvPhone: [number, number] = [1 / (PHONE.cols - 2), 1 / (PHONE.rows - 2)];

const DEFS = {
  me: {
    uv: uvScreen,
    make: (k) => ({
      z: k.h * RELIEF,
      depth: 8,
      color: tint(BLUE, [1, 1, 1], k.h ? 0.5 + k.tone * 0.5 : 0),
      shade: k.shade * 0.85,
      text: k.h ? k.num : BLANK,
      ink: 0.26,
      line: k.h ? 1 : k.near * 0.4,
      sx: k.h ? 0.97 : 1,
      sy: k.h ? 0.97 : 1,
      delay: k.rnd[7],
    }),
  },
  messy: { uv: uvScreen, make: (k) => ({ ...messy(k), sx: 0.97, sy: 0.97 }) },
  sheet: { uv: uvScreen, make: sheet },

  // ---------- tujuh demo: tiap "-in" adalah masalahnya, lalu demo itu menyelesaikannya ----------
  seven: {
    uv: uvScreen,
    make: (k) => {
      const on = isSeven(k.c, k.r);
      return { color: on ? PAPER : BLUE, z: on ? 4.5 + k.rnd[2] * 0.8 : 0, depth: on ? 5 : 0.3, text: on ? k.num : BLANK, ink: 0.3, line: on ? 1 : k.near * 0.4, delay: wallDelay(k) };
    },
  },
  pos: { tex: 'pos-evo', uv: uvScreen, make: screen },
  // internet putus: sebagian sel padam
  'pos-in': {
    tex: 'pos-evo',
    uv: uvScreen,
    make: (k) => (rand(Math.floor(k.c / 3) + 7, Math.floor(k.r / 2) + 3) < 0.42 ? { ...screen(k), tex: 0, color: DEEP, z: -2.2, line: 0.5 } : { ...screen(k), delay: wallDelay(k) }),
  },
  // dua buku yang tidak pernah cocok
  'accounting-in': {
    tex: 'accounting',
    uv: uvScreen,
    make: (k) => {
      const side = k.c < COLS / 2 ? -1 : 1;
      return { ...screen(k), x: k.x + side * 2.4, y: k.y - side * 3.4, z: side < 0 ? 0 : 3 };
    },
  },
  accounting: { tex: 'accounting', uv: uvScreen, make: (k) => ({ ...screen(k), delay: Math.abs(k.c - COLS / 2) / COLS }) },
  // baris roster bertukar tempat
  'hrms-in': {
    tex: 'hrms',
    uv: uvPhone,
    make: (k) => {
      const p = phone(k);
      const band = Math.floor(k.pr / 8);
      return { ...p, x: (p.x ?? 0) + (band % 2 ? 1 : -1) * (6 + (band % 3) * 3), z: (p.z ?? 0) + (band % 2 ? 5 : 0) };
    },
  },
  hrms: { tex: 'hrms', uv: uvPhone, make: phone },
  // dua booking berebut satu tempat
  'sanctuary-in': {
    tex: 'sanctuary',
    uv: uvPhone,
    make: (k) => {
      const p = phone(k);
      const side = k.pr < PHONE.rows / 2 ? 1 : -1;
      return { ...p, x: (p.x ?? 0) + side * 5, y: (p.y ?? 0) - side * 15, z: (p.z ?? 0) + (side > 0 ? 7 : 0), rz: side * 0.06 };
    },
  },
  sanctuary: { tex: 'sanctuary', uv: uvPhone, make: phone },
  // kolom prospek digeser satu per satu
  'crm-in': {
    tex: 'crm',
    uv: uvScreen,
    make: (k) => {
      const g = Math.floor(k.c / 8);
      return { ...screen(k), x: k.x + (g - 2.5) * 2.2, y: k.y + [4, -3, 2, -5, 3, -2][g], z: g % 2 ? 3.5 : 0, delay: g / 6 };
    },
  },
  crm: { tex: 'crm', uv: uvScreen, make: (k) => ({ ...screen(k), delay: Math.floor(k.c / 8) / 5.2 }) },
  // jawaban berjatuhan, lalu kembali
  'lms-in': {
    tex: 'lms',
    uv: uvScreen,
    make: (k) => {
      const r = k.rnd;
      if (r[0] > 0.2 + (k.r / ROWS) * 0.5) return screen(k);
      return { ...screen(k), x: k.x + (r[1] - 0.5) * 6, y: k.y - 6 - r[2] * 14, z: 2 + r[3] * 9, rx: (r[4] - 0.5) * 3, ry: (r[5] - 0.5) * 2, rz: (r[6] - 0.5) * 2 };
    },
  },
  lms: { tex: 'lms', uv: uvScreen, make: screen },
  // paket kiriman: enam sisi, 320 sel per sisi
  'kavana-in': {
    uv: uvPhone,
    make: (k) => {
      const side = Math.floor(k.i / 320);
      const n = k.i % 320;
      const a = (n % 20) - 9.5;
      const b = 7.5 - Math.floor(n / 20);
      const w = 10 * CELL_W;
      const tape = Math.abs(a) < 2;
      const base: Partial<Look> = { color: tape ? BLUE : HEAD, text: BLANK, line: 0.8, depth: 0.2, delay: k.rnd[7] };
      const x = a * CELL_W;
      if (side === 0) return { ...base, x, y: b, z: w };
      if (side === 1) return { ...base, x: -x, y: b, z: -w, ry: Math.PI };
      if (side === 2) return { ...base, x: w, y: b, z: -x, ry: Math.PI / 2, color: HEAD };
      if (side === 3) return { ...base, x: -w, y: b, z: x, ry: -Math.PI / 2, color: HEAD };
      const s = (w * 2) / 16;
      return { ...base, x, y: side === 4 ? 8 : -8, z: -b * s * (side === 4 ? 1 : -1), rx: ((side === 4 ? -1 : 1) * Math.PI) / 2, sy: s, color: tape ? BLUE : PAPER };
    },
  },
  kavana: { tex: 'kavana', uv: uvPhone, make: phone },

  // ---------- cara kerja ----------
  // seperempat sel, dua kali lebih besar, supaya isinya terbaca dari jauh
  sample: {
    uv: uvScreen,
    make: (k) => {
      const m = messy(k, 1.2);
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
      if (done) return { ...app(k), delay: (k.c / COLS) * 0.8 };
      const r = k.rnd;
      return { ...app(k), x: k.x + 3 + r[2] * 5, y: k.y + (r[3] - 0.5) * 8, z: 4 + r[4] * 12, rx: (r[5] - 0.5) * 2, ry: (r[6] - 0.5) * 2, sx: 0.8, sy: 0.8, delay: k.rnd[7] };
    },
  },
  done: { uv: uvScreen, make: (k) => ({ ...app(k), delay: (k.c / COLS) * 0.8 }) },

  // ---------- penutup ----------
  // sosok yang sama, kali ini biru di atas putih
  about: {
    uv: uvScreen,
    make: (k) =>
      k.h
        ? { z: k.h * RELIEF * 1.25, depth: 6, color: tint(DEEP, [0.36, 0.5, 1], k.tone), shade: 0, text: BLANK, line: 1, sx: 0.96, sy: 0.96, delay: k.rnd[7] }
        : { sx: 0, sy: 0, depth: 0.1, color: BLUE, text: BLANK, delay: k.rnd[7] * 0.5 },
  },
  // satu baris panjang yang berakhir di sel email
  strip: {
    uv: uvScreen,
    make: (k) => {
      const c = k.i % STRIP.cols;
      const r = Math.floor(k.i / STRIP.cols);
      return { x: (c + 0.5) * CELL_W, y: (STRIP.rows - 1) / 2 - r, depth: 0.1, text: k.rnd[5] < 0.6 ? k.num : BLANK, ink: 0.42, delay: k.rnd[7] };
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
