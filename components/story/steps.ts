import { Color, type Material, Mesh, MeshBasicMaterial, MultiplyBlending, PerspectiveCamera, PlaneGeometry, Scene, type Texture, Vector3, WebGLRenderer } from 'three';
import { pixelRatio } from '@/lib/pixels';
import { C } from '@/lib/tokens';
import { breathe, picture } from './baked';

/*
 * Mesin satu ruangan (kamera, menggambar), dipakai how-scene.ts dan pos-scene.ts.
 * How I work: ruangannya menempel di layar selama kartu-kartunya bergulir. POS (`tap`): ruangannya diam di tempat dan bergerak saat sakelarnya ditekan.
 * `build` mengisi scene dan mengembalikan pose(s): 0 = kartu pertama, 1 = kartu kedua, dan seterusnya.
 */
export interface Kit {
  scene: Scene;
  small: boolean;
  aniso: number;
  /** Dibuang bersama scene-nya. Gambar juga dikirim ke kartu grafis sebelum bagian ini terlihat. */
  keep: <T extends { dispose(): void }>(x: T) => T;
  /** bayangan di lantai, di bawah ruangan */
  shade: Mesh;
}
/** Tinggi isi ruangan dan titik tengahnya. */
interface Look {
  tall: number;
  mid: number;
  /** Kamera mendekat: kelipatan dan titik tengahnya di titik s. */
  close?: (s: number) => [zoom: number, mid: number];
  /** Tujuan s untuk tiap keadaan sakelar (`net`). Tanpa ini, gulirlah yang menggerakkan. */
  tap?: number[];
}
const TAN = Math.tan((15 * Math.PI) / 360);

export async function mountSteps(section: HTMLElement, cancelled: () => boolean, look: Look, build: (kit: Kit) => Promise<(s: number) => void>): Promise<(() => void) | undefined> {
  const canvas = section.querySelector('canvas')!;
  const small = window.innerWidth < 900;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const used: { dispose(): void }[] = [renderer];
  const free = () => used.splice(0).reverse().forEach((x) => x.dispose());
  const keep = <T extends { dispose(): void }>(x: T) => (used.push(x), x);
  const isPicture = (x: object): x is Texture => 'isTexture' in x;

  try {
    const scene = new Scene();
    scene.background = new Color(C.head);
    const ground = keep(await picture('/shop/ground.webp', 1));
    const shade = new Mesh(keep(new PlaneGeometry(9.2, 8.2).rotateX(-Math.PI / 2)), keep(new MeshBasicMaterial({ map: ground, blending: MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false })) as Material);
    shade.position.y = -0.215;
    scene.add(shade);
    const pose = await build({ scene, small, aniso, keep, shade });
    if (cancelled()) return void free();

    // ---------- pandangan ----------
    const camera = new PerspectiveCamera(15, 1, 0.5, 200);
    const eye = new Vector3();
    const cards = [...section.querySelectorAll<HTMLElement>('[data-text]')];
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let vw = 1;
    let vh = 1;
    let stops = cards.map((_, i) => i);
    let sharp = 1;
    let s = 0;
    let want = 0;
    const read = () => {
      if (look.tap) return;
      const y = window.scrollY;
      let i = 0;
      while (i < stops.length - 2 && y > stops[i + 1]) i++;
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
      const w = wide && !look.tap ? vw * 0.5 : vw;
      const h = look.tap ? vh * 0.96 : wide ? vh * 0.8 : vh * 0.46;
      const scale = Math.min((w * 0.92) / 6.2, h / look.tall);
      const [zoom, mid] = look.close?.(s) ?? [1, look.mid];
      const dist = vh / scale / zoom / 2 / TAN;
      const yaw = 0.44 + tilt.x * 0.05;
      const pitch = 0.3 + tilt.y * 0.03;
      eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist);
      camera.position.set(eye.x, mid + eye.y, eye.z);
      camera.lookAt(0, mid, 0);
      camera.aspect = vw / vh;
      if (!look.tap) camera.setViewOffset(vw, vh, wide ? vw * 0.235 : 0, wide ? -vh * 0.03 : vh * 0.5 - (h / 2 + 64), vw, vh);
    };

    measure();
    // sakelarnya mungkin sudah ditekan sebelum ruangannya siap
    if (look.tap) want = look.tap[Number(section.querySelector<HTMLElement>('[data-net]')?.dataset.net ?? 0)];
    s = want;
    // semua benda tampil sebentar, supaya shader dan gambarnya sudah siap sebelum gulirnya sampai
    aim();
    await renderer.compileAsync(scene, camera);
    for (const t of used.filter(isPicture)) {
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
      // sakelar: kecepatan tetap, supaya tiap kejadiannya sempat dilihat
      s = look.tap ? Math.min(want, s + Math.min(0.05, ms / 1000) * 0.8) : calm ? want : near(s, want, k);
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
      tilt.tx = e.clientX / window.innerWidth - 0.5;
      tilt.ty = e.clientY / window.innerHeight - 0.5;
      wake();
    };
    const onNet = (e: Event) => {
      want = look.tap![(e as CustomEvent<number>).detail];
      if (want < s) s = 0; // dimatikan lagi: ceritanya mulai dari awal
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
    if (look.tap) section.addEventListener('net', onNet);
    else window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    section.dataset.ready = '';

    return () => {
      visible = false;
      if (raf) cancelAnimationFrame(raf);
      sized.disconnect();
      seen.disconnect();
      section.removeEventListener('net', onNet);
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
