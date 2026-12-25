import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { getDemo } from '@/content/demos';
import { breathe, mix, model, part, picture } from './baked';
import { mountSteps } from './steps';

/*
 * POS EVO: 0 = toko ramai, 1 = internet mati, 2 = pelanggan tetap membayar dan struknya keluar, 3 = internet kembali dan penjualan masuk ke sheet.
 * Ruangan dan bendanya dari scripts/shop/internet.py, layarnya foto demo asli (scripts/pos-screens.cjs).
 */
// urutannya sama dengan Bagian() di internet.py
const PARTS = ['ruang', 'barang1', 'barang2', 'barang3', 'struk', 'uang', 'internet', 'silang', 'papan', 'baris1', 'baris2', 'baris3', 'nota'] as const;
type Name = (typeof PARTS)[number];
/** Titik tumpu: benda membesar dari sini. */
const PIVOT: Partial<Record<Name, [number, number, number]>> = {
  barang1: [1.42, 1.06, 0.62], barang2: [1.66, 1.06, 0.5], barang3: [1.68, 1.06, 0.78], uang: [0.2, 1.06, 0.85], internet: [-1.35, 3.62, -1.6], silang: [-1.35, 3.62, -1.42],
  papan: [0.72, 3, -1.72], baris1: [0.72, 3.75, -1.67], baris2: [0.72, 3.52, -1.67], baris3: [0.72, 3.29, -1.67], struk: [-0.76, 1.2, 0.48],
};
/** Diekspor 2 m lebih rendah, karena format modelnya hanya muat 4 m (`turun` di internet.py). */
const HIGH: Name[] = ['internet', 'silang', 'papan', 'baris1', 'baris2', 'baris3'];
const ROWS = ['baris1', 'baris2', 'baris3'] as const;
/** Tiga penjualan yang menunggu berjajar di depan printer. */
const WAIT = [-1.0, -0.72, -0.44];

/** Mendekat ke meja kasir saat pelanggan membayar, lalu mundur lagi supaya sheet-nya terlihat. */
const close = (s: number): [number, number] => {
  const e = part(s, 1.05, 1.6) * (1 - part(s, 2.02, 2.34));
  return [1 + 0.16 * e, mix(1.95, 1.75, e)];
};

export const mount = (section: HTMLElement, cancelled: () => boolean) =>
  mountSteps(section, cancelled, { tall: 6.5, mid: 1.95, close, tap: [0, 2, 3] }, async ({ scene, small, aniso, keep }) => {
    const demo = getDemo('pos-evo')!;
    const paid = document.documentElement.lang === 'id' ? 'id' : 'en';
    const [info, baked, ...apps] = await Promise.all([
      model('/shop/pos.bin'),
      picture(`/shop/pos${small ? '-m' : ''}.webp`, aniso),
      picture('/demos/pos-evo/sale.webp', aniso),
      picture('/demos/pos-evo/sale-off.webp', aniso),
      picture(`/demos/pos-evo/moment-${paid}-m.webp`, aniso),
      picture(demo.poster800, aniso),
    ]);
    [baked, ...apps].forEach(keep);

    const skin = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide }));
    const sign = keep(new MeshBasicMaterial({ map: baked })); // tanda internet: kelabu saat mati
    const lit = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide })); // yang tidak ikut meredup
    const at = {} as Record<Name, Group>;
    const slips: Group[] = [];
    for (const [i, shape] of info.shapes.entries()) {
      const name = PARTS[i];
      const [x, y, z] = PIVOT[name] ?? [0, 0, 0];
      const g = keep(shape());
      const make = () => {
        const m = new Mesh(g, name === 'internet' ? sign : name === 'ruang' || name.startsWith('barang') ? skin : lit);
        m.scale.setScalar(4);
        m.position.set(-x, (HIGH.includes(name) ? 2 : 0) - y, -z);
        const group = new Group().add(m);
        group.position.set(x, y, z);
        scene.add(group);
        return group;
      };
      at[name] = make();
      if (name === 'nota') slips.push(at.nota, make(), make());
      if (i % 4 === 3) await breathe();
    }
    const [sx, sy, sz, sw, sh] = info.screens[0];
    const face = keep(new MeshBasicMaterial({ map: apps[0] }));
    const glass = new Mesh(keep(new PlaneGeometry(1, 1)), face);
    glass.position.set(sx, sy, sz + 0.004);
    glass.scale.set(sw, sh, 1);
    scene.add(glass);

    const put = (name: Name, size: number, up = 0) => {
      const g = at[name];
      g.visible = size > 0.06;
      g.scale.setScalar(Math.max(0.001, size));
      g.position.y = (PIVOT[name]?.[1] ?? 0) + up;
    };
    return (s: number) => {
      const b = s - 1; // 1 ke 2: uang diterima, struk keluar, penjualannya menunggu
      const c = s - 2; // 2 ke 3: internet kembali, yang menunggu terbang ke sheet
      // barang ketiga jatuh tepat sebelum internetnya mati
      (['barang1', 'barang2', 'barang3'] as const).forEach((n, i) => {
        const e = i < 2 ? 1 : part(s, 0.02, 0.26);
        put(n, Math.min(1, e * 2.2), (1 - e) * 1.2);
      });
      const cut = part(s, 0.34, 0.56);
      const back = part(c, 0.04, 0.24);
      const off = cut * (1 - back);
      sign.color.setRGB(1, 1, 1).lerp(sign.color.clone().setRGB(0.62, 0.42, 0.16), off); // birunya jadi kelabu
      const pop = Math.sin(Math.PI * part(c, 0.04, 0.34)) * 0.22;
      put('internet', 1 + pop);
      put('silang', part(s, 0.46, 0.7) * (1 - part(c, 0, 0.14)), (1 - part(s, 0.46, 0.7)) * 0.9);
      skin.color.setRGB(1, 1, 1).lerp(skin.color.clone().setRGB(0.66, 0.72, 0.83), off);

      const cash = part(b, 0.04, 0.32);
      put('uang', Math.min(1, cash * 2), (1 - cash) * 1.1);
      const print = part(b, 0.34, 0.82);
      at.struk.visible = print > 0;
      at.struk.scale.set(1.12, 1.45, 1);
      at.struk.position.y = 1.2 - 1.3 * (1 - print); // keluar dari dalam printer
      const map = apps[c > 0.3 ? 3 : b > 0.32 ? 2 : s > 0.5 ? 1 : 0];
      if (face.map !== map) face.map = map;

      const board = part(c, 0.1, 0.34);
      at.papan.visible = board > 0;
      at.papan.scale.set(1, Math.max(0.001, board), 1);
      slips.forEach((g, i) => {
        const wait = part(b, 0.6 + i * 0.09, 0.8 + i * 0.09);
        const fly = part(c, 0.32 + i * 0.13, 0.62 + i * 0.13);
        const [rx, ry, rz] = PIVOT[ROWS[i]]!;
        g.visible = wait > 0.06 && fly < 1;
        g.scale.setScalar(Math.max(0.001, wait * (1.25 - fly * 0.5)));
        g.position.set(mix(WAIT[i], rx, fly), mix(1.26, ry, fly) + Math.sin(Math.PI * fly) * 0.9, mix(0.84, rz + 0.2, fly));
        const row = part(c, 0.58 + i * 0.13, 0.7 + i * 0.13);
        put(ROWS[i], row);
      });
    };
  });
