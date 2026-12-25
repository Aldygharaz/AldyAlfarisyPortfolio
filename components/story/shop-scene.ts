import { Box3, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MultiplyBlending, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, Texture, Vector2, Vector3, WebGLRenderer } from 'three';
import { getDemo } from '@/content/demos';
import { pixelRatio } from '@/lib/pixels';
import { C } from '@/lib/tokens';
import { breathe, mix, model, part, picture } from './baked';

/*
 * Toko di hero yang membuka jadi tiga ruangan. Satu kanvas untuk #hero dan #levelup: selama satu layar gulir, atap dan dindingnya
 * mengayun terbuka, dua ruangan lain merapat, lalu tiap ruangan bisa dimasuki.
 * Cahaya, bayangan, dan pantulan sudah dipanggang di Blender (scripts/shop), jadi di sini tidak ada lampu,
 * paling banyak belasan panggilan gambar, dan hanya menggambar kalau ada yang berubah.
 */
const DEMO = ['sanctuary', 'pos-evo', 'hrms']; // urutannya sama dengan ROOMS di Story.tsx
const STEP = 5.35;
const FLOOR = 3.8; // jarak antar lantai kalau ruangan bertumpuk, dengan tempat untuk papan di tiap lantai
const TAN = Math.tan((15 * Math.PI) / 360);
/** Potongan kulit toko, urutannya sama dengan scripts/shop/muka.py: engsel, sumbu putar, sudut, lalu kapan mengayun dan kapan mengecil ke engselnya. */
const SHELL = [
  { pivot: [-2.3, 0, 1.85], turn: 'y', by: -2.0, swing: [0.1, 0.48], away: [0.36, 0.6] },
  { pivot: [2.3, 0, -1.85], turn: 'y', by: 1.75, swing: [0.14, 0.5], away: [0.38, 0.6] },
  { pivot: [0, 3, -1.95], turn: 'x', by: -1.75, swing: [0.02, 0.42], away: [0.32, 0.56] },
] as const;

type View = { x: number; y: number; z: number; dx: number; dy: number; dist: number; ox: number; oy: number };

async function mountShop(section: HTMLElement, canvas: HTMLCanvasElement, cancelled: () => boolean): Promise<(() => void) | undefined> {
  const walk = section.parentElement!;
  const figure = walk.querySelector<HTMLElement>('[data-figure]')!;
  const small = window.innerWidth < 900;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const used: { dispose(): void }[] = [renderer];
  const free = () => used.splice(0).reverse().forEach((x) => x.dispose());
  const keep = <T extends { dispose(): void }>(x: T) => (used.push(x), x);
  const demos = DEMO.map((s) => getDemo(s)!);

  try {
    const [info, front, baked, paint, ground, ...apps] = await Promise.all([
      model('/shop/rooms.bin'),
      model('/shop/front.bin'),
      picture(`/shop/rooms${small ? '-m' : ''}.webp`, aniso),
      picture(`/shop/front${small ? '-m' : ''}.webp`, aniso),
      picture('/shop/ground.webp', 1),
      // gambar yang sama dengan dinding hasil, jadi tidak diunduh dua kali; yang tajam baru diambil saat ruangannya dimasuki
      ...demos.map((d) => picture(d.poster800, aniso)),
    ]);
    [baked, paint, ground, ...apps].forEach(keep);
    if (cancelled()) return void free();

    // ---------- isi ----------
    const scene = new Scene();
    scene.background = new Color(C.sky);
    const skin = keep(new MeshBasicMaterial({ map: baked, side: DoubleSide }));
    const shade = keep(new MeshBasicMaterial({ map: ground, blending: MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false }));
    const flat = keep(new PlaneGeometry(9.2, 8.2).rotateX(-Math.PI / 2));
    const plane = keep(new PlaneGeometry(1, 1));
    const rooms: Group[] = [];
    const shades: Mesh[] = [];
    const faces: MeshBasicMaterial[] = [];
    for (const [i, shape] of info.shapes.entries()) {
      const body = new Mesh(keep(shape()), skin);
      body.scale.setScalar(4);
      const [x, y, z, w, h] = info.screens[i];
      const app = new Mesh(plane, keep(new MeshBasicMaterial({ map: apps[i] })));
      app.position.set(x, y, z + 0.004);
      app.scale.set(w, h, 1);
      faces.push(app.material);
      rooms.push(new Group().add(body, app));
      const under = new Mesh(flat, shade);
      shades.push(under);
      scene.add(rooms[i], under);
      await breathe();
    }
    // kulit toko menempel di ruangan tengah
    const coat = keep(new MeshBasicMaterial({ map: paint, side: DoubleSide }));
    const shell = front.shapes.map((shape, i) => {
      const [x, y, z] = SHELL[i].pivot;
      const m = new Mesh(keep(shape()), coat);
      m.scale.setScalar(4);
      m.position.set(-x, -y, -z);
      const hinge = new Group().add(m);
      hinge.position.set(x, y, z);
      rooms[1].add(hinge);
      return hinge;
    });

    // ---------- pandangan ----------
    const camera = new PerspectiveCamera(15, 1, 0.5, 200);
    let vw = 1;
    let vh = 1;
    let head = 0; // tinggi judul, ruangan disusun di bawahnya
    let bar = 0; // batas bawah tombol pindah, saat sudah di dalam ruangan
    let drop = 0; // jarak gulir dari hero ke bagian ini
    let sharp = 1;
    let focus = -1;
    let open = 0; // 0 = toko tertutup di hero, 1 = tiga ruangan
    let want = 0;
    let far = 0; // posisi gulir terjauh sejak masuk ruangan: selama belum mundur, halaman masih menuju ke sini
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const lift = [0, 0, 0];
    let hover = -1;
    const tabs = [...section.querySelectorAll<HTMLButtonElement>('[data-room]')];
    const doors = [...section.querySelectorAll<HTMLButtonElement>('[data-door]')];
    const cards = [...section.querySelectorAll<HTMLElement>('[data-card]')];
    const tower = () => vw < 760 || vw / vh < 0.9;
    const place = () => {
      const dock = part(open, 0.4, 0.96);
      rooms.forEach((r, i) => {
        // dua ruangan lain datang dari samping dan merapat ke toko yang sudah terbuka
        const away = (i - 1) * (1 - dock) * 16;
        r.visible = i === 1 || dock > 0;
        r.position.set((tower() ? 0 : (i - 1) * STEP) + away, (tower() ? (1 - i) * FLOOR : 0) + lift[i] * 0.14, 0);
        // bertumpuk di HP: bayangan toko menyusut ke bawahnya, lalu lantai terbawah datang dengan bayangannya sendiri
        const under = tower() && i === 1 ? 1 - 0.6 * part(open, 0.16, 0.4) : 1;
        shades[i].position.set(r.position.x, r.position.y - lift[i] * 0.14 - 0.215, 0);
        shades[i].scale.setScalar(under);
        shades[i].visible = r.visible && (!tower() || i === 2 || (i === 1 && open < 0.4));
      });
      shell.forEach((h, i) => {
        const s = SHELL[i];
        h.rotation[s.turn] = s.by * part(open, s.swing[0], s.swing[1]);
        h.scale.setScalar(Math.max(0.001, 1 - part(open, s.away[0], s.away[1])));
        h.visible = open < s.away[1];
      });
    };
    let hero: View;
    const blend = (a: View, b: View, e: number) => {
      const v = { ...b };
      for (const key of Object.keys(b) as (keyof View)[]) v[key] = key === 'dist' ? a.dist * (b.dist / a.dist) ** e : mix(a[key], b[key], e);
      return v;
    };
    const view = (): View => (focus < 0 && open < 1 ? blend(hero, inside(), part(open, 0.12, 0.96)) : inside());
    const inside = (): View => {
      const free = vh - head;
      if (focus < 0) {
        const wide = tower() ? 6.9 : 17.4;
        const tall = tower() ? 12.6 : 5.6;
        const scale = Math.min((vw * (tower() ? 0.96 : 0.94)) / wide, (free * 0.94) / tall);
        return { x: tower() ? 0.1 : 0.05, y: tower() ? 1.15 : 1.05, z: 0, dx: tower() ? 0.26 : 0.24, dy: tower() ? 0.24 : 0.33, dist: vh / scale / 2 / TAN, ox: 0, oy: head / 2 };
      }
      const [x, y, z, w] = info.screens[focus];
      const wide = vw >= 900;
      const scale = wide ? Math.min((vw * 0.4) / w, (vh * 0.52) / (w * 0.625)) : (vw * 0.84) / w;
      return { x: rooms[focus].position.x + x, y: (tower() ? (1 - focus) * FLOOR : 0) + y, z, dx: 0.05, dy: 0.1, dist: vh / scale / 2 / TAN, ox: wide ? vw * 0.16 : 0, oy: wide ? vh * 0.03 : (bar - vh * 0.36) / 2 };
    };
    let now: View;
    let from: View;
    let t0 = -1;
    const eye = new Vector3();
    const aim = () => {
      const yaw = now.dx + tilt.x * 0.05;
      const pitch = now.dy + tilt.y * 0.03;
      eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(now.dist);
      camera.position.set(now.x + eye.x, now.y + eye.y, now.z + eye.z);
      camera.lookAt(now.x, now.y, now.z);
      camera.aspect = vw / vh;
      camera.setViewOffset(vw, vh, -now.ox, -now.oy, vw, vh);
    };
    // papan menempel di tepi depan lantai ruangannya
    const spot = new Vector3();
    const hang = () => {
      if (focus >= 0 || open < 0.5) return;
      camera.updateMatrixWorld();
      doors.forEach((b, i) => {
        spot.set(0, -0.2, 1.95).add(rooms[i].position).project(camera);
        b.style.translate = `${((spot.x + 1) / 2) * vw}px ${((1 - spot.y) / 2) * vh - (1 - want) * drop}px`;
        b.toggleAttribute('data-hot', hover === i);
      });
    };
    const resize = () => {
      vw = canvas.clientWidth || 1;
      vh = canvas.clientHeight || 1;
      const edge = section.getBoundingClientRect().top;
      head = section.querySelector('.shop-head')!.getBoundingClientRect().bottom - edge;
      bar = tabs[0].parentElement!.getBoundingClientRect().bottom - edge;
      drop = section.offsetTop;
      // toko tertutup duduk tepat di tempat gambar diamnya di hero
      const f = figure.getBoundingClientRect();
      const top = walk.getBoundingClientRect().top;
      const scale = Math.min((f.width * 0.96) / 6.1, f.height / 4.75);
      hero = { x: 0.1, y: 1.3, z: 0, dx: 0.44, dy: 0.28, dist: vh / scale / 2 / TAN, ox: f.left + f.width / 2 - vw / 2, oy: f.top - top + f.height / 2 - vh / 2 };
      renderer.setPixelRatio(pixelRatio(vw, vh) * sharp);
      renderer.setSize(vw, vh, false);
      place();
      now = view();
      t0 = -1;
    };

    const scrolled = () => Math.min(1, Math.max(0, -walk.getBoundingClientRect().top / Math.max(1, section.offsetTop)));
    const measure = () => {
      want = scrolled();
      if (focus >= 0) far = Math.max(far, want);
      // di dalam ruangan, geseran kecil tidak menutup toko; setengah jalan ke hero baru dianggap pergi
      if (want > 0.995 || (focus >= 0 && (want > 0.5 || want === far))) want = 1;
    };
    measure();
    open = want;

    // shader dan gambar dikirim ke kartu grafis sebelum bagian ini terlihat, sedikit demi sedikit
    resize();
    aim();
    await renderer.compileAsync(scene, camera);
    for (const t of [baked, paint, ground, ...apps]) {
      if (cancelled()) return void free();
      renderer.initTexture(t);
      await breathe();
    }

    // ---------- menggambar ----------
    let raf = 0;
    let last = 0;
    let run = 0;
    let slow = 0;
    let visible = false;
    let wave = 0; // saat toko pertama kali terbuka, tiap ruangan terangkat bergantian: tanda bisa dimasuki
    const near = (a: number, b: number, k: number) => (Math.abs(b - a) < 0.002 ? b : a + (b - a) * k);
    const frame = (time: number) => {
      raf = 0;
      const ms = time - last;
      last = time;
      // pengaman: perangkat yang keteteran dapat gambar yang sedikit kurang tajam
      if (++run > 3 && ms < 400 && sharp > 0.55) {
        slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 6) {
          slow = -3;
          sharp *= 0.82;
          renderer.setPixelRatio(pixelRatio(vw, vh) * sharp);
        }
      }
      const k = 1 - Math.exp(-Math.min(0.05, ms / 1000) * 6);
      open = calm ? want : near(open, want, k * 1.3);
      section.toggleAttribute('data-open', open > 0.9 || focus >= 0);
      walk.toggleAttribute('data-moved', open > 0.03);
      if (!wave && open === 1) wave = calm ? -1 : time;
      if (t0 === 0) t0 = time;
      if (t0 > 0) {
        const x = calm ? 1 : Math.min(1, (time - t0) / 1100);
        const e = x * x * x * (x * (x * 6 - 15) + 10);
        now = blend(from, view(), e);
        if (x === 1) t0 = -1;
      } else now = view();
      tilt.x = near(tilt.x, tilt.tx, k);
      tilt.y = near(tilt.y, tilt.ty, k);
      let busy = open !== want || t0 >= 0 || tilt.x !== tilt.tx || tilt.y !== tilt.ty;
      lift.forEach((v, i) => {
        const x = (time - wave - 250 - i * 240) / 620;
        const nod = wave > 0 && focus < 0 && x < 1;
        const to = hover === i && focus < 0 && open > 0.9 ? 1 : 0;
        lift[i] = nod ? Math.max(0, Math.sin(Math.PI * Math.max(0, x))) * 1.7 : near(v, to, k * 1.6);
        if (nod || lift[i] !== to) busy = true;
      });
      place();
      aim();
      hang();
      renderer.render(scene, camera);
      if (busy) wake();
      else {
        run = 0;
        section.dataset.at = String(focus);
      }
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    // ---------- masuk dan keluar ruangan ----------
    const enter = (i: number) => {
      if (i === focus) return;
      const last = focus;
      const held = document.activeElement as HTMLButtonElement; // fokus papan ketik ikut pindah, karena tombol yang ditekan menghilang
      focus = i;
      hover = -1;
      canvas.style.cursor = '';
      delete section.dataset.at;
      section.toggleAttribute('data-in', i >= 0);
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.room) === i)));
      cards.forEach((c, j) => c.toggleAttribute('data-on', j === i));
      if (doors.includes(held)) tabs[i + 1].focus({ preventScroll: true });
      else if (i < 0 && tabs.includes(held)) doors[last].focus({ preventScroll: true });
      from = { ...now };
      t0 = 0;
      wake();
      const d = demos[i];
      if (small || !d || faces[i].userData.sharp) return;
      faces[i].userData.sharp = true;
      picture(d.poster, aniso)
        .then((t) => {
          if (!used.length) return t.dispose();
          faces[i].map = keep(t);
          wake();
        })
        .catch(() => {}); // gambar yang sudah ada tetap tampil
    };
    const ray = new Raycaster();
    const box = new Box3();
    const hit = new Vector3();
    const under = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((e.clientX - r.left) / vw) * 2 - 1, 1 - ((e.clientY - r.top) / vh) * 2), camera);
      let best = -1;
      let near = Infinity;
      rooms.forEach((g, i) => {
        if (!g.visible) return;
        box.min.set(-2.3, -0.2, -1.85).add(g.position);
        box.max.set(2.3, 2.9, 1.85).add(g.position);
        const d = ray.ray.intersectBox(box, hit) ? hit.distanceTo(camera.position) : Infinity;
        if (d < near) {
          near = d;
          best = i;
        }
      });
      return best;
    };
    const onClick = (e: MouseEvent) => {
      if (focus >= 0) return;
      const i = under(e);
      if (open > 0.9) enter(i);
      else if (i >= 0) section.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' });
    };
    const onScroll = () => {
      measure();
      // digulir balik ke hero: keluar dulu dari ruangan
      if (want < 1 && focus >= 0) enter(-1);
      if (open !== want) wake();
    };
    const onTab = (e: Event) => go(Number((e.currentTarget as HTMLElement).dataset.room));
    /** Lewat tombol: bagian ini dipaskan ke layar dulu, karena pembaca layar suka menggeser halaman sebelum menekan. */
    const go = (i: number) => {
      far = scrolled();
      enter(i);
      if (Math.abs(section.getBoundingClientRect().top) > 2) section.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' });
    };
    const onDoor = (e: Event) => go(doors.indexOf(e.currentTarget as HTMLButtonElement));
    const onHot = (e: Event) => {
      hover = e.type === 'pointerenter' || e.type === 'focus' ? doors.indexOf(e.currentTarget as HTMLButtonElement) : -1;
      wake();
    };
    const HOT = ['pointerenter', 'pointerleave', 'focus', 'blur'];
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || focus < 0) return;
      const i = focus;
      go(-1);
      doors[i].focus({ preventScroll: true });
    };
    const onMove = (e: PointerEvent) => {
      if (calm || e.pointerType === 'touch') return;
      tilt.tx = e.clientX / vw - 0.5;
      tilt.ty = e.clientY / vh - 0.5;
      hover = focus < 0 ? under(e) : -1;
      canvas.style.cursor = hover < 0 ? '' : 'pointer';
      wake();
    };
    const onLeave = () => {
      hover = -1;
      wake();
    };
    const sized = new ResizeObserver(() => {
      resize();
      measure();
      wake();
    });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run = 0;
      wake();
    });
    // gambar pertama langsung ada, supaya tidak ada layar kosong saat bagian ini masuk
    renderer.render(scene, camera);
    sized.observe(canvas);
    sized.observe(figure);
    window.addEventListener('scroll', onScroll, { passive: true });
    seen.observe(canvas);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);
    section.addEventListener('keydown', onKey);
    tabs.forEach((b) => b.addEventListener('click', onTab));
    doors.forEach((b) => {
      b.addEventListener('click', onDoor);
      HOT.forEach((x) => b.addEventListener(x, onHot));
    });
    section.dataset.ready = '';

    return () => {
      visible = false;
      if (raf) cancelAnimationFrame(raf);
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('keydown', onKey);
      tabs.forEach((b) => b.removeEventListener('click', onTab));
      doors.forEach((b) => {
        b.removeEventListener('click', onDoor);
        HOT.forEach((x) => b.removeEventListener(x, onHot));
      });
      delete section.dataset.ready;
      section.removeAttribute('data-open');
      walk.removeAttribute('data-moved');
      free();
    };
  } catch (err) {
    free();
    throw err;
  }
}

/** Toko dulu, karena langsung terlihat. Scene sel (demo, About, kontak) menyusul setelah toko tampil. */
export async function mountStory(canvas: HTMLCanvasElement, onReady: () => void, cancelled: () => boolean): Promise<(() => void) | undefined> {
  const shop = canvas.closest('[data-journey]')!.querySelector<HTMLElement>('.shop')!;
  const close = await mountShop(shop, shop.parentElement!.querySelector('canvas')!, cancelled).catch(() => void shop.classList.add('flat'));
  try {
    if (cancelled()) return void close?.();
    const { mountSheet } = await import('./sheet-scene');
    const stop = await mountSheet(canvas, onReady, cancelled);
    // cerita POS dan How I work baru diunduh saat tinggal dua layar lagi
    const ends: (() => void)[] = [];
    const load = { 'demo-pos-evo': () => import('./pos-scene'), how: () => import('./how-scene') };
    const near = new IntersectionObserver((list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue;
        near.unobserve(e.target);
        const el = e.target as HTMLElement;
        load[el.id as keyof typeof load]()
          .then(({ mount }) => mount(el, cancelled))
          .then((x) => void (cancelled() ? x?.() : x && ends.push(x)))
          .catch(() => el.classList.add('flat'));
      }
    }, { rootMargin: '200% 0px' });
    for (const id of Object.keys(load)) near.observe(document.getElementById(id)!);
    return () => {
      near.disconnect();
      ends.forEach((x) => x());
      close?.();
      stop?.();
    };
  } catch (err) {
    close?.();
    throw err;
  }
}
