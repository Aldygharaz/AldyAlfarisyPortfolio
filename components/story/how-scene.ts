import { Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { getDemo } from '@/content/demos';
import { breathe, model, part, picture } from './baked';
import { mountSteps } from './steps';

/*
 * How I work: satu ruangan yang dibangun di depan mata, satu tahap per langkah. 0 = duduk bareng, 1 = denah, 2 = perabot turun, 3 = lampu menyala dan kunci diserahkan.
 * Semua cahaya sudah dipanggang (scripts/shop/kerja.py): lantai dan dinding punya versi siang dan versi lampu menyala yang ditumpuk.
 */
// urutannya sama dengan Bagian() di kerja.py
const PARTS = ['lantai1', 'lantai3', 'lantai4', 'belakang3', 'belakang4', 'kiri3', 'kiri4', 'denah', 'pensil', 'rapat', 'bangku1', 'bangku2', 'meja', 'layar', 'bel', 'lampu', 'rak', 'pot', 'karpet', 'kunci'] as const;
type Name = (typeof PARTS)[number];
const NIGHT: Name[] = ['lantai4', 'belakang4', 'kiri4'];
/** Titik tumpu: benda membesar dari sini. Yang tidak disebut memakai tengah lantai. */
const PIVOT: Partial<Record<Name, [number, number, number]>> = {
  denah: [-2.2, 0, 0], pensil: [1, 0, 1.1],
  rapat: [0.1, 0, 0.1], bangku1: [-0.95, 0, 0.35], bangku2: [1.1, 0, 0.3], meja: [0.35, 0, 0.3], layar: [0.35, 0, 0.3], bel: [0.35, 0, 0.3],
  lampu: [0.36, 2.95, 0.3], rak: [-1.32, 0, -1.28], pot: [1.82, 0, -1.15], karpet: [0.35, 0, 1.2], kunci: [0.3, 0, 1.2],
};
/** Benda yang turun di langkah 3: kapan, dan dari setinggi apa. Semua mendarat di atas denah, sebelum denahnya memudar: tempat berdirinya di lantai terpanggang gelap.
 *  Layar dan bel turun bersama mejanya, karena alasan yang sama. */
const DROP: [Name, number, number, number][] = [['rak', 0.1, 0.4, 1.6], ['pot', 0.16, 0.5, 1.8], ['meja', 0.28, 0.62, 1.9], ['layar', 0.28, 0.62, 1.9], ['bel', 0.28, 0.62, 1.9], ['lampu', 0.42, 0.72, 0.9], ['karpet', 0.5, 0.74, 0.5]];

export const mount = (section: HTMLElement, cancelled: () => boolean) =>
  mountSteps(section, cancelled, { tall: 5.1, mid: 1.15 }, async ({ scene, small, aniso, keep, shade }) => {
    const [info, baked, app] = await Promise.all([
      model('/shop/work.bin'),
      picture(`/shop/work${small ? '-m' : ''}.webp`, aniso),
      picture(getDemo('sanctuary')!.poster800, aniso),
    ]);
    [baked, app].forEach(keep);

    // ---------- isi ----------
    const day = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide }));
    const props = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide })); // perabot, ikut hangat saat lampu menyala
    const night = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    const plan = keep(new MeshBasicMaterial({ map: baked, transparent: true }));
    const at = {} as Record<Name, Group>;
    for (const [i, shape] of info.shapes.entries()) {
      const name = PARTS[i];
      const [x, y, z] = PIVOT[name] ?? [0, 0, 0];
      const m = new Mesh(keep(shape()), name === 'denah' ? plan : NIGHT.includes(name) ? night : DROP.some(([n]) => n === name && n !== 'lampu') ? props : day);
      m.scale.setScalar(4);
      m.position.set(-x, -y, -z);
      const g = new Group().add(m);
      g.position.set(x, y, z);
      at[name] = g;
      scene.add(g);
      if (i % 4 === 3) await breathe();
    }
    const [sx, sy, sz, sw, sh] = info.screens[0];
    const face = keep(new MeshBasicMaterial({ map: app, transparent: true }));
    const glass = new Mesh(keep(new PlaneGeometry(1, 1)), face);
    glass.position.set(sx - PIVOT.layar![0], sy - PIVOT.layar![1], sz - PIVOT.layar![2] + 0.004);
    glass.scale.set(sw, sh, 1);
    at.layar.add(glass);

    // ---------- satu titik di perjalanan 0 sampai 3 ----------
    const warm = new Color(0.9, 0.84, 0.76);
    const put = (name: Name, size: number, up = 0) => {
      const g = at[name];
      g.visible = size > 0.06;
      g.scale.setScalar(Math.max(0.001, size));
      g.position.y = (PIVOT[name]?.[1] ?? 0) + up;
    };
    return (s: number) => {
      const a = s; // 0 ke 1: denah digelar, meja rapat diangkat
      const b = s - 1; // 1 ke 2: dinding tumbuh, perabot turun ke garisnya, denah memudar jadi lantai
      const c = s - 2; // 2 ke 3: kunci diserahkan, lampu menyala, layar hidup
      const roll = part(a, 0.04, 0.46);
      const fade = part(b, 0.76, 0.98);
      at.denah.visible = roll > 0 && fade < 1;
      at.denah.scale.x = Math.max(0.001, roll);
      plan.opacity = 1 - fade;
      (['bangku1', 'bangku2', 'rapat'] as const).forEach((n, i) => {
        const e = part(a, 0.38 + i * 0.07, 0.7 + i * 0.07);
        put(n, 1 - e, e * 1.6);
      });
      const pen = part(a, 0.72, 0.98);
      const gone = part(b, 0, 0.16);
      put('pensil', pen * (1 - gone), (1 - pen) * 1.2 + gone * 0.8);
      const wall = part(b, 0.03, 0.36);
      for (const n of ['belakang3', 'belakang4', 'kiri3', 'kiri4'] as const) {
        at[n].visible = wall > 0.004;
        at[n].scale.y = Math.max(0.001, wall);
      }
      shade.scale.setScalar(0.56 + 0.44 * wall); // bayangannya ikut melebar saat dinding berdiri
      at.lantai1.visible = wall < 1;
      at.lantai3.visible = wall === 1 && c < 1;
      for (const [n, from, to, high] of DROP) {
        const e = part(b, from, to);
        put(n, Math.min(1, e * 2.2), (1 - e) * high + (n === 'karpet' ? 0.012 * (1 - fade) : 0));
      }
      const lit = part(c, 0.4, 0.76);
      night.opacity = lit;
      NIGHT.forEach((n) => (at[n].visible = lit > 0));
      if (lit === 1) at.belakang3.visible = at.kiri3.visible = at.karpet.visible = false;
      props.color.setRGB(1, 1, 1).lerp(warm, lit);
      const on = part(c, 0.66, 0.96);
      glass.visible = on > 0;
      face.opacity = on;
      const key = part(c, 0.04, 0.46);
      put('kunci', Math.min(1, key * 2), (1 - key) * 1.7);
      at.kunci.rotation.y = (1 - key) * 2.6;
    };
  });
