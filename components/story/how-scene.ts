import { Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MultiplyBlending, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { getDemo } from '@/content/demos';
import { pixelRatio } from '@/lib/pixels';
import { C } from '@/lib/tokens';
import { breathe, model, part, picture } from './baked';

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
const TAN = Math.tan((15 * Math.PI) / 360);

export async function mountHow(section: HTMLElement, cancelled: () => boolean): Promise<(() => void) | undefined> {
  const canvas = section.querySelector('canvas')!;
  const small = window.innerWidth < 900;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const used: { dispose(): void }[] = [renderer];
  const free = () => used.splice(0).reverse().forEach((x) => x.dispose());
  const keep = <T extends { dispose(): void }>(x: T) => (used.push(x), x);

  try {
    const [info, baked, ground, app] = await Promise.all([
      model('/shop/work.bin'),
      picture(`/shop/work${small ? '-m' : ''}.webp`, aniso),
      picture('/shop/ground.webp', 1),
      picture(getDemo('sanctuary')!.poster800, aniso),
    ]);
    [baked, ground, app].forEach(keep);
    if (cancelled()) return void free();

    // ---------- isi ----------
    const scene = new Scene();
    scene.background = new Color(C.head);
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
    const shade = new Mesh(keep(new PlaneGeometry(9.2, 8.2).rotateX(-Math.PI / 2)), keep(new MeshBasicMaterial({ map: ground, blending: MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false })));
    shade.position.y = -0.215;
    scene.add(shade);

    // ---------- satu titik di perjalanan 0 sampai 3 ----------
    const warm = new Color(0.9, 0.84, 0.76);
    const put = (name: Name, size: number, up = 0) => {
      const g = at[name];
      g.visible = size > 0.06;
      g.scale.setScalar(Math.max(0.001, size));
      g.position.y = (PIVOT[name]?.[1] ?? 0) + up;
    };
    const pose = (s: number) => {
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

    // ---------- pandangan ----------
    const camera = new PerspectiveCamera(15, 1, 0.5, 200);
    const eye = new Vector3();
    const cards = [...section.querySelectorAll<HTMLElement>('[data-text]')];
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let vw = 1;
    let vh = 1;
    let stops = [0, 1, 2, 3];
    let sharp = 1;
    let s = 0;
    let want = 0;
    const read = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < 2 && y > stops[i + 1]) i++;
      const t = Math.min(1, Math.max(0, (y - stops[i]) / Math.max(1, stops[i + 1] - stops[i])));
      // tiap langkah punya jeda di kedua ujungnya, supaya hasilnya sempat dilihat; di HP geraknya menunggu kartu lama lewat dari atas ruangan
      want = i + Math.min(1, Math.max(0, vw >= 900 ? (t - 0.12) / 0.76 : (t - 0.3) / 0.65));
    };
    const measure = () => {
      vw = canvas.clientWidth || 1;
      vh = canvas.clientHeight || 1;
      renderer.setPixelRatio(pixelRatio(vw, vh) * sharp);
      renderer.setSize(vw, vh, false);
      const wide = vw >= 900;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // kartu di tengah layar lebar; di HP kartu duduk di bawah (di atas tombol WhatsApp), ruangan di atasnya
      stops = cards.map((el) => {
        const r = el.getBoundingClientRect();
        return Math.min(max, r.top + window.scrollY + (wide ? r.height / 2 - vh * 0.52 : r.height + 84 - vh));
      });
      read();
    };
    const aim = () => {
      const wide = vw >= 900;
      const w = wide ? vw * 0.5 : vw;
      const h = wide ? vh * 0.8 : vh * 0.46;
      const scale = Math.min((w * 0.92) / 6.2, h / 5.1);
      const dist = vh / scale / 2 / TAN;
      const yaw = 0.44 + tilt.x * 0.05;
      const pitch = 0.3 + tilt.y * 0.03;
      eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist);
      camera.position.set(eye.x, 1.15 + eye.y, eye.z);
      camera.lookAt(0, 1.15, 0);
      camera.aspect = vw / vh;
      camera.setViewOffset(vw, vh, wide ? vw * 0.235 : 0, wide ? -vh * 0.03 : vh * 0.5 - (h / 2 + 64), vw, vh);
    };

    measure();
    s = want;
    // semua benda tampil sebentar, supaya shader dan gambarnya sudah siap sebelum gulirnya sampai
    aim();
    await renderer.compileAsync(scene, camera);
    for (const t of [baked, ground, app]) {
      if (cancelled()) return void free();
      renderer.initTexture(t);
      await breathe();
    }
    renderer.render(scene, camera);

    // ---------- menggambar ----------
    let raf = 0;
    let last = 0;
    let run = 0;
    let slow = 0;
    let visible = false;
    const near = (a: number, b: number, k: number) => (Math.abs(b - a) < 0.002 ? b : a + (b - a) * k);
    const draw = () => {
      pose(s);
      aim();
      renderer.render(scene, camera);
    };
    const frame = (time: number) => {
      raf = 0;
      const ms = time - last;
      last = time;
      // pengaman yang sama dengan shop-scene.ts: perangkat yang keteteran dapat gambar yang sedikit kurang tajam
      if (++run > 3 && ms < 400 && sharp > 0.55) {
        slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 6) {
          slow = -3;
          sharp *= 0.82;
          renderer.setPixelRatio(pixelRatio(vw, vh) * sharp);
        }
      }
      const k = 1 - Math.exp(-Math.min(0.05, ms / 1000) * 6);
      s = calm ? want : near(s, want, k);
      tilt.x = near(tilt.x, tilt.tx, k);
      tilt.y = near(tilt.y, tilt.ty, k);
      draw();
      if (s !== want || tilt.x !== tilt.tx || tilt.y !== tilt.ty) wake();
      else {
        run = 0;
        section.dataset.at = s.toFixed(2);
      }
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      read();
      if (s !== want) wake();
    };
    const onMove = (e: PointerEvent) => {
      if (calm || !visible || e.pointerType === 'touch') return;
      tilt.tx = e.clientX / vw - 0.5;
      tilt.ty = e.clientY / vh - 0.5;
      wake();
    };
    const sized = new ResizeObserver(() => {
      measure();
      draw();
      wake();
    });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run = 0;
      wake();
    });
    draw();
    sized.observe(canvas);
    sized.observe(document.body); // bagian di atasnya bisa berubah tinggi
    seen.observe(canvas);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    section.dataset.ready = '';

    return () => {
      visible = false;
      if (raf) cancelAnimationFrame(raf);
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      delete section.dataset.ready;
      free();
    };
  } catch (err) {
    free();
    throw err;
  }
}
