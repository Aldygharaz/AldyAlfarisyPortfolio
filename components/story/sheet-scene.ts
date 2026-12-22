import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  FloatType,
  InstancedBufferGeometry,
  LinearMipmapLinearFilter,
  Mesh,
  NearestFilter,
  NoColorSpace,
  PerspectiveCamera,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { getDemo } from '@/content/demos';
import { C } from '@/lib/tokens';
import { fragmentShader, vertexShader } from './shaders';
import { FOLDER, FOLDER_DEMOS } from './folder';
import { buildStates, CELL_W, clamp01, INDEX, INFO, LABELS, mix, N, rgb, ROW_COUNT, ROWS, STATE_IDS, WALL_W, type TexId } from './states';
import { buildMoves, LANDED, placeView, STOPS, type Frame, type Move, type View } from './timeline';

const FOV = 28;
const TAN = Math.tan((FOV * Math.PI) / 360);
const ATLAS = 8; // 8 x 8 kotak

function labelAtlas(anisotropy: number, size: number) {
  const px = (size / 2048) * 78;
  const cw = size / ATLAS;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  const family = getComputedStyle(document.body).fontFamily;
  LABELS.forEach((text, i) => {
    g.font = `600 ${px}px ${family}`;
    const fit = Math.min(1, (cw * 0.86) / g.measureText(text).width);
    g.font = `600 ${Math.floor(px * fit)}px ${family}`;
    g.fillText(text, (i % ATLAS) * cw + cw / 2, Math.floor(i / ATLAS) * cw + cw / 2);
  });
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = anisotropy;
  return t;
}

/** Beri giliran ke browser, supaya mulai scene tidak jadi satu tugas panjang yang menahan sentuhan. */
const breathe = () => new Promise<void>((ok) => setTimeout(ok, 0));

/** Mengembalikan fungsi bersih-bersih. `cancelled` dicek di tiap jeda karena halaman bisa sudah ditinggalkan. */
export async function mountSheet(canvas: HTMLCanvasElement, onReady: () => void, cancelled: () => boolean): Promise<(() => void) | undefined> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(new Color(0), 0);
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const small = window.innerWidth < 900;

  await breathe();
  const data = new DataTexture(await buildStates(breathe), N, STATE_IDS.length * ROW_COUNT, RGBAFormat, FloatType);
  data.minFilter = data.magFilter = NearestFilter;
  data.needsUpdate = true;
  await breathe();
  const labels = labelAtlas(anisotropy, small ? 1024 : 2048);
  await breathe();

  const geometry = new InstancedBufferGeometry();
  const box = new BoxGeometry(CELL_W, 1, 1);
  geometry.index = box.index;
  geometry.setAttribute('position', box.getAttribute('position'));
  geometry.setAttribute('normal', box.getAttribute('normal'));
  geometry.instanceCount = N;

  // gambar demo yang belum datang tampil sebagai warna kepala kolom
  const px = rgb(C.head).map((v) => Math.round(v * 255));
  const empty = new DataTexture(new Uint8Array([...px, 255]), 1, 1);
  empty.needsUpdate = true;
  const u = {
    uData: { value: data },
    uLabels: { value: labels },
    uTexA: { value: empty as Texture },
    uTexB: { value: empty as Texture },
    uInk: { value: new Vector3(...rgb(C.ink)) },
    uA: { value: 0 },
    uB: { value: 0 },
    uT: { value: 0 },
    uFlip: { value: 0 },
    uArc: { value: 0 },
    uUvA: { value: new Vector2() },
    uUvB: { value: new Vector2() },
    uPulse: { value: 1 },
    uHover: { value: new Vector3() },
    uCard: { value: new Vector4(-1e5, -1e5, 0, 0) },
    uCardGap: { value: 60 },
  };
  const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms: u });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const camera = new PerspectiveCamera(FOV, 1, 1, 900);

  const pictures = new Map<TexId, Texture>();
  const free = () => {
    pictures.forEach((t) => {
      (t.image as ImageBitmap | undefined)?.close?.();
      t.dispose();
    });
    [data, labels, empty].forEach((t) => t.dispose());
    box.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };

  try {
    await renderer.compileAsync(scene, camera);
    if (!cancelled()) {
      renderer.initTexture(labels);
      await breathe();
      renderer.initTexture(data);
      await breathe();
    }
  } catch (err) {
    free();
    throw err;
  }
  if (cancelled()) {
    free();
    return;
  }

  const root = canvas.closest<HTMLElement>('[data-journey]')!;
  // layar demo di halaman: dinding mendarat di sini, lalu gambar HTML-nya yang dibaca
  const screens = new Map([...root.querySelectorAll<HTMLElement>('[data-stop]')].flatMap((el) => {
    const screen = el.querySelector<HTMLElement>('[data-screen]');
    return screen ? [[el.dataset.stop as TexId, screen] as const] : [];
  }));

  // ---------- gambar demo, dimuat satu langkah di depan ----------
  const asked = new Set<TexId>();
  let gone = false;
  const load = async (id: TexId | undefined) => {
    if (!id || asked.has(id)) return;
    asked.add(id);
    const url =
      id === 'app' ? getDemo('pos-evo')![small ? 'poster800' : 'poster'] : id === 'folder' ? FOLDER_DEMOS : screens.get(id)!.dataset[small ? 'small' : 'large']!;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url} ${res.status}`);
      const t = new Texture(await createImageBitmap(await res.blob(), { imageOrientation: 'flipY' }));
      if (gone) return;
      t.flipY = false;
      t.colorSpace = NoColorSpace;
      t.anisotropy = anisotropy;
      t.needsUpdate = true;
      renderer.initTexture(t);
      pictures.set(id, t);
      wake();
    } catch {
      asked.delete(id); // dicoba lagi saat dinding lewat sini berikutnya
    }
  };

  // ---------- keadaan ----------
  const figure = root.querySelector<HTMLElement>('[data-figure]')!;
  const mail = root.querySelector<HTMLElement>('[data-mail]')!;
  const marks = [...root.querySelectorAll<HTMLElement>('[data-stop]')];
  const keys = marks.map((el) => el.dataset.stop!);
  const cards = marks.map((el) => el.querySelector<HTMLElement>('.step-cell'));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vw = 1;
  let vh = 1;
  let ratio = 1;
  let stops: number[] = [];
  let moves: Move[] = [];
  let cardBoxes: ({ x: number; y: number; w: number; h: number } | null)[] = [];
  let target = 0;
  let s = 0;
  let pulse = calm ? 1 : 0;
  const pointer = new Vector2();
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const hover = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
  let raf = 0;
  let last = 0;
  let visible = true;
  let ready = false;

  const progress = () => {
    const y = window.scrollY;
    if (y <= stops[0]) return 0;
    for (let i = 1; i < stops.length; i++) if (y < stops[i]) return i - 1 + (y - stops[i - 1]) / Math.max(1, stops[i] - stops[i - 1]);
    return stops.length - 1;
  };

  const measure = () => {
    vw = canvas.clientWidth || 1;
    vh = canvas.clientHeight || 1;
    const wide = vw >= 900;
    ratio = Math.min(window.devicePixelRatio, wide ? 2 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    const sy = window.scrollY;
    const top = root.getBoundingClientRect().top + sy;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 56;
    const tabs = root.querySelector<HTMLElement>('[data-tabs]')?.offsetHeight ?? 0;
    const texts = marks.map((el) => (el.querySelector<HTMLElement>('[data-text]') ?? el).getBoundingClientRect());

    stops = marks.map((_, i) => {
      const key = keys[i];
      const r = texts[i];
      const y = r.top + sy;
      if (key === 'hero') return top;
      if (key === 'showcase') return y;
      if (key.startsWith('line-')) return y + r.height / 2 - vh * (wide ? 0.5 : 0.8);
      const screen = screens.get(key as TexId)?.getBoundingClientRect();
      // mendarat begitu layarnya terlihat utuh, sebelum pengunjung mulai membaca
      if (screen) return screen.bottom + sy - (vh - tabs) + Math.min(24, vh * 0.03);
      // perpindahan ke kontak baru mulai saat celah di bawah tanya jawab sudah terbuka, supaya terlihat
      if (key === 'ask') return y + r.height - vh * 0.7;
      if (key === 'contact') return mail.getBoundingClientRect().bottom + sy - vh * (wide ? 0.62 : 0.6);
      if (wide) return y + Math.min(r.height, vh * 0.7) / 2 - (vh + header - tabs) / 2;
      // layar kecil: teks duduk di bawah, dinding di ruang kosong di atasnya
      return Math.min(y + r.height - vh + tabs, y - vh * 0.46);
    });
    for (let i = 1; i < stops.length; i++) stops[i] = Math.max(stops[i - 1] + 1, Math.min(stops[i], max - (stops.length - 1 - i)));

    const fig = figure.getBoundingClientRect();
    const fy = fig.top + sy - top;
    // folder di tengah tempatnya, sedikit miring supaya tebalnya terlihat
    const fw = (FOLDER.c1 - FOLDER.c0 + 1) * CELL_W;
    const fh = FOLDER.r1 - FOLDER.r0 + 1;
    const hero: View = {
      k: Math.min((fig.width * 0.86) / fw, (fig.height * 0.86) / fh),
      cx: fig.left + fig.width / 2,
      cy: fy + fig.height / 2,
      yaw: wide ? -0.16 : -0.1,
      pitch: 0.1,
      x: 0,
      y: (ROWS - 1) / 2 - (FOLDER.r0 + FOLDER.r1) / 2,
    };
    const m = mail.getBoundingClientRect();
    const strip: View = { k: m.height / 12, cx: m.left, cy: m.top + sy + m.height / 2, yaw: 0, pitch: 0, x: 0, y: 0, pinned: true };
    const onScreen = (el: HTMLElement): View => {
      const r = el.getBoundingClientRect();
      return { k: r.width / WALL_W, cx: r.left + r.width / 2, cy: r.top + sy + r.height / 2, yaw: 0, pitch: 0, x: 0, y: 0, pinned: true };
    };
    const side = Math.min(1.2, vw / vh);
    const views = keys.map((key, i): View => {
      const place = STOPS[key].place;
      const screen = screens.get(key as TexId);
      if (screen) return onScreen(screen);
      if (key === 'hero') return hero;
      if (key === 'showcase' || key === 'line-1') return { k: wide ? vh / 17 : vw / 15, cx: vw * (wide ? 0.62 : 0.5), cy: vh * (wide ? 0.5 : 0.36), yaw: 0.42, pitch: 0.5, x: 3, y: 2 };
      if (key === 'line-2') return { k: wide ? vh / 25 : vw / 21, cx: vw * (wide ? 0.62 : 0.5), cy: vh * (wide ? 0.5 : 0.36), yaw: -0.3, pitch: 0.16, x: -4, y: 7 };
      if (key === 'line-3')
        return { k: wide ? Math.min((vw * 0.58) / 64, (vh * 0.8) / ROWS) : (vw * 0.94) / 64, cx: vw * (wide ? 0.685 : 0.5), cy: vh * (wide ? 0.53 : 0.4), yaw: wide ? -0.2 * side : 0, pitch: wide ? 0.05 : 0, x: 0, y: 0 };
      if (!place) return strip;
      const clear = texts[i].top + sy - stops[i];
      const f: Frame = { w: vw, h: vh, wide, header, tabs: 0, clear: Math.max(header + 160, clear) };
      return placeView(place, f);
    });
    moves = buildMoves(keys, views, strip, vh);
    cardBoxes = cards.map((el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + sy + r.height / 2, w: r.width / 2, h: r.height / 2 };
    });
    target = progress();
    // dibaca scripts/*.cjs dan tes, supaya tidak menghitung ulang posisi yang sama
    root.dataset.stops = stops.map(Math.round).join(' ');
  };

  // ---------- satu frame ----------
  const aim = (a: View, b: View, t: number) => {
    const sy = window.scrollY;
    // skala dicampur secara geometris supaya zoom terasa rata
    const k = a.k * Math.pow(b.k / a.k, t);
    const dist = vh / k / (2 * TAN);
    const live = a.pinned && b.pinned ? 0 : b.pinned ? 1 - t : 1;
    const yaw = mix(a.yaw, b.yaw, t) + tilt.x * 0.035 * live;
    const pitch = mix(a.pitch, b.pitch, t) - tilt.y * 0.025 * live;
    const x = mix(a.x, b.x, t);
    const y = mix(a.y, b.y, t);
    const cy = mix(a.cy - (a.pinned ? sy : 0), b.cy - (b.pinned ? sy : 0), t);
    camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y - Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(x, y, 0);
    camera.aspect = vw / vh;
    camera.near = Math.max(1, dist - 120);
    camera.far = dist + 200;
    camera.setViewOffset(vw, vh, vw / 2 - mix(a.cx, b.cx, t), vh / 2 - cy, vw, vh);
    camera.updateMatrixWorld();
  };

  const pose = (s: number) => {
    let i = 0;
    while (i < moves.length - 1 && s >= moves[i + 1].from) i++;
    const m = moves[i];
    const t = clamp01((s - m.from) / (m.to - m.from));
    const ia = INFO[m.a];
    const ib = INFO[m.b];
    u.uA.value = INDEX[m.a];
    u.uB.value = INDEX[m.b];
    u.uT.value = t;
    u.uFlip.value = m.flip;
    u.uArc.value = m.arc;
    u.uUvA.value.set(...ia.uv);
    u.uUvB.value.set(...ib.uv);
    const ta = ia.tex && pictures.get(ia.tex);
    const tb = ib.tex && pictures.get(ib.tex);
    u.uTexA.value = ta ?? empty;
    u.uTexB.value = tb ?? empty;
    for (const near of [moves[i - 1], m, moves[i + 1], moves[i + 2]]) {
      if (near) {
        void load(INFO[near.a].tex);
        void load(INFO[near.b].tex);
      }
    }
    aim(m.va, m.vb, t * t * (3 - 2 * t));

    // sekali mendarat, gambar HTML tetap di tempatnya; dinding berangkat lagi dari baliknya
    screens.forEach((el, key) => {
      if (!el.dataset.landed && s >= keys.indexOf(key) - 1 + LANDED) el.dataset.landed = '';
    });

    // kalimat yang sedang tampil: sel di sekitarnya dikosongkan
    const n = cardBoxes[Math.round(s)] ?? cardBoxes[Math.ceil(s)] ?? cardBoxes[Math.floor(s)];
    if (n) u.uCard.value.set(n.x * ratio, (vh - (n.y - window.scrollY)) * ratio, n.w * ratio, n.h * ratio);
    u.uCardGap.value = Math.min(110, vw * 0.12) * ratio;
  };


  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    // mengikuti gulir dengan lembut, supaya gerak dinding tidak terasa menyentak
    s += (target - s) * (1 - Math.exp(-dt * 3.5));
    if (Math.abs(target - s) < 0.0004) s = target;
    if (ready && pulse < 1) pulse = Math.min(1, pulse + dt / 1.5);
    hover.on += (hover.want - hover.on) * (1 - Math.exp(-dt * 6));
    hover.x += (hover.tx - hover.x) * (1 - Math.exp(-dt * 12));
    hover.y += (hover.ty - hover.y) * (1 - Math.exp(-dt * 12));
    tilt.x += (tilt.tx - tilt.x) * (1 - Math.exp(-dt * 5));
    tilt.y += (tilt.ty - tilt.y) * (1 - Math.exp(-dt * 5));
    if (hover.want === 0 && hover.on < 0.004) hover.on = 0;

    u.uPulse.value = pulse;
    u.uHover.value.set(hover.x, hover.y, hover.on);
    pose(s);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
    const still =
      s === target &&
      pulse >= 1 &&
      Math.abs(hover.want - hover.on) < 0.004 &&
      Math.hypot(hover.tx - hover.x, hover.ty - hover.y) < 0.01 &&
      Math.hypot(tilt.tx - tilt.x, tilt.ty - tilt.y) < 0.002;
    // tidak ada yang berubah: berhenti menggambar sampai ada gulir atau kursor
    if (!still) wake();
  };
  const wake = () => {
    if (raf || !visible || gone) return;
    raf = requestAnimationFrame(frame);
  };

  // ---------- masukan ----------
  const onScroll = () => {
    target = progress();
    wake();
  };
  const onMove = (ev: PointerEvent) => {
    if (!visible || ev.pointerType === 'touch') return;
    pointer.set((ev.clientX / vw) * 2 - 1, -((ev.clientY / vh) * 2 - 1));
    if (!calm) {
      tilt.tx = pointer.x;
      tilt.ty = pointer.y;
    }
    // sel tidak lagi menonjol di bawah kursor: hanya dinding yang sedikit miring
    wake();
  };
  const onLeave = () => {
    hover.want = tilt.tx = tilt.ty = 0;
    wake();
  };
  const resize = new ResizeObserver(() => {
    measure();
    wake();
  });
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = performance.now();
    wake();
  });

  measure();
  s = target;
  resize.observe(canvas);
  resize.observe(root);
  seen.observe(canvas);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  wake();

  return () => {
    gone = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    resize.disconnect();
    seen.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    free();
  };
}
