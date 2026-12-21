import { PAGE, ROWS, WALL_W, CELL_W, type StateId } from './states';

/** Tempat dinding di layar: kotak piksel, sudut pandang, dan titik dunia yang dilihat. */
export interface View {
  /** piksel per satuan dunia */
  k: number;
  cx: number;
  cy: number;
  yaw: number;
  pitch: number;
  x: number;
  y: number;
  /** menempel di elemen halaman: layar demo dan sel email */
  pinned?: boolean;
}

/** Satu perpindahan. Mulai dan selesai dihitung dalam satuan pemberhentian (0 = hero, 1 = dinding hasil, dst). */
export interface Move {
  a: StateId;
  b: StateId;
  from: number;
  to: number;
  flip: 0 | 1;
  arc: number;
  va: View;
  vb: View;
}

interface Place {
  side: 'right' | 'left';
  shape: 'wall' | 'page';
  yaw: number;
  pitch: number;
  fill?: number;
  /** geser mendatar, bagian dari lebar layar */
  dx?: number;
  /** berdiri di tepi bawah, bukan di tengah */
  stand?: boolean;
}
interface Stop {
  state: StateId;
  /** keadaan antara, yaitu masalah yang diselesaikan demo ini */
  via?: StateId;
  flip?: 1;
  arc?: number;
  /** selesai lebih awal, dipakai kalau dinding menyeberangi tempat teks berikutnya */
  by?: number;
  place?: Place;
}

// Kuncinya sama dengan atribut data-stop di DOM. Urutan mengikuti DOM, bukan objek ini.
// Selain ledakan folder, lengkungan dibatasi 1,5 dan tidak ada sel yang berbalik: dua pembaca baru mengira garis-garis sel yang berbalik itu rusak.
export const STOPS: Record<string, Stop> = {
  hero: { state: 'folder' },
  // satu-satunya gerak besar: folder meledak jadi sheet berantakan, lalu menunggu di balik dinding hasil
  showcase: { state: 'messy', arc: 4 },
  'line-1': { state: 'messy' },
  'line-2': { state: 'sheet' },
  'line-3': { state: 'pos', arc: 1.5 },
  // tiga demo mendarat di [data-screen], jadi tidak punya Place
  sanctuary: { state: 'sanctuary', via: 'sanctuary-in', arc: 1.5 },
  hrms: { state: 'hrms', via: 'hrms-in', arc: 1.5 },
  'pos-evo': { state: 'pos-evo', via: 'pos-evo-in', arc: 1.5 },
  'how-1': { state: 'sample', arc: 1.5, place: { side: 'left', shape: 'wall', yaw: 0.32, pitch: 0.2, fill: 1.35, dx: -0.1 } },
  'how-2': { state: 'spec', arc: 1.5, place: { side: 'left', shape: 'page', yaw: 0.3, pitch: 0.1 } },
  'how-3': { state: 'build', arc: 1.5, place: { side: 'left', shape: 'wall', yaw: 0.46, pitch: 0.26, fill: 0.94, dx: -0.02 } },
  'how-4': { state: 'done', arc: 1, place: { side: 'left', shape: 'wall', yaw: 0.2, pitch: 0.14, fill: 1 } },
  about: { state: 'about', arc: 1.5, by: 0.58, place: { side: 'right', shape: 'wall', yaw: 0.3, pitch: 0.03, fill: 1.55, stand: true } },
  // sheet yang sama dengan About, tertutup bidang tanya jawab. Perjalanan ke kontak baru mulai saat bidang itu lewat.
  ask: { state: 'about', place: { side: 'right', shape: 'wall', yaw: 0.3, pitch: 0.03, fill: 1.55, stand: true } },
  contact: { state: 'one', via: 'strip', arc: 1.5 },
};

const SIZE = { wall: [WALL_W, ROWS], page: [PAGE.cols * CELL_W, PAGE.rows] } as const;

export interface Frame {
  w: number;
  h: number;
  wide: boolean;
  header: number;
  /** bagian layar kecil yang bebas dari teks, dari atas */
  clear: number;
  tabs: number;
}

export function placeView(p: Place, f: Frame): View {
  const [w, h] = SIZE[p.shape];
  const box = f.wide
    ? { x: p.side === 'right' ? f.w * 0.45 : 0, w: f.w * (p.side === 'right' ? 0.55 : 0.52), y: f.header, h: f.h - f.header - f.tabs }
    : { x: 0, w: f.w, y: f.header, h: f.clear - f.header };
  const fill = (p.fill ?? 1) * (p.shape === 'wall' ? 0.95 : 0.88);
  // sosok yang berdiri boleh lebih lebar dari tempatnya, tapi kepalanya tidak boleh terpotong
  const k = Math.min((box.w * fill) / w, (box.h * (p.stand ? 0.96 : fill)) / h);
  const calm = f.wide ? 1 : 0.7;
  const cy = p.stand ? box.y + box.h - (h / 2 - 1) * k : box.y + box.h / 2;
  return { k, cx: box.x + box.w / 2 + (f.wide ? (p.dx ?? 0) * f.w : 0), cy, yaw: p.yaw * calm, pitch: p.pitch * calm, x: 0, y: 0 };
}

/** Bagian perjalanan ke satu demo saat dindingnya sudah rata. Di titik ini gambar HTML menggantikannya. */
export const LANDED = 0.96;

/** Susun semua perpindahan dari urutan pemberhentian. */
export function buildMoves(keys: string[], views: View[], strip: View, vh: number): Move[] {
  const moves: Move[] = [];
  for (let i = 1; i < keys.length; i++) {
    const s = STOPS[keys[i]];
    const a = STOPS[keys[i - 1]].state;
    const base = i - 1;
    const va = views[i - 1];
    const vb = views[i];
    const flip = s.flip ?? 0;
    const arc = s.arc ?? 0;
    if (keys[i] === 'showcase') {
      // folder meledak begitu pengunjung mulai menggulir, sebelum dinding hasil menutupinya
      moves.push({ a, b: s.state, from: base + 0.02, to: base + 0.6, flip, arc, va, vb });
    } else if (keys[i] === 'contact') {
      moves.push({ a, b: 'strip', from: base + 0.2, to: base + 0.74, flip, arc, va, vb: strip });
      moves.push({ a: 'strip', b: 'one', from: base + 0.84, to: base + 0.99, flip: 0, arc: 0, va: strip, vb: strip });
    } else if (s.via) {
      // masalahnya diperagakan di tengah layar, lalu dinding mendarat rata di tempat gambarnya
      const half: View = { ...vb, cy: vh * 0.52, k: vb.k * 0.9, yaw: i % 2 ? -0.3 : 0.3, pitch: 0.1, pinned: false };
      // dari satu demo ke demo berikutnya dinding menunggu dulu, supaya yang sedang dibaca tidak terganggu
      const from = va.pinned ? 0.36 : 0.1;
      moves.push({ a, b: s.via, from: base + from, to: base + 0.62, flip, arc, va, vb: half });
      moves.push({ a: s.via, b: s.state, from: base + 0.67, to: base + LANDED, flip: 0, arc: 0, va: half, vb });
    } else moves.push({ a, b: s.state, from: base + 0.12, to: base + (s.by ?? 0.92), flip, arc, va, vb });
  }
  return moves;
}
