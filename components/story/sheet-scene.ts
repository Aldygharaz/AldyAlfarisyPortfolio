import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  NoColorSpace,
  PerspectiveCamera,
  Plane,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import grid from '@/content/portrait-cells.json';
import { C } from '@/lib/tokens';

/*
 * Satu dinding 48 x 40 sel, empat keadaan (lihat DESIGN.md):
 *   0 sosok   1 sheet berantakan   2 sheet rapi   3 aplikasi
 * Semua warna dihitung langsung di ruang sRGB supaya sel biru sama persis dengan biru halaman.
 */
const { cols: COLS, rows: ROWS } = grid;
const N = COLS * ROWS;
const CELL_W = 4 / 3;
const WALL_W = COLS * CELL_W;
const RELIEF = 5.2;
const FOV = 28;
const TAN = Math.tan((FOV * Math.PI) / 360);

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
};

// ---------- isi sel ----------
const NEAT = ['1,240', '86', '312', '2,075', '48', '990', '15', '7,310', '624', '1,008', '57', '430', '9', '3,562', '271', '104', '18', '845', '6,090', '33', '1,716', '520', '72', '4,405', '160', '2,318', '61', '397'];
const MESSY = ['#REF!', '#N/A', 'paid?', '=SUM(B2:B9)', 'copy (2)', '1240', 'ask again', 'final_v3', '12 Mar', '??', '1.240,0', 'see below', 'TOTAL', 'x', '3/4/25', 'old'];
const HEADS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].slice(0, 18);
const LABELS = [...NEAT, ...MESSY, ...HEADS];
const ATLAS = 8; // 8 x 8 kotak
const BLANK = 63;

function labelAtlas(anisotropy: number, size: number) {
  const px = (size / 2048) * 78;
  const cw = size / ATLAS;
  const ch = size / ATLAS;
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
    g.fillText(text, (i % ATLAS) * cw + cw / 2, Math.floor(i / ATLAS) * ch + ch / 2);
  });
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = anisotropy;
  return t;
}

// ---------- data tetap per sel ----------
interface Cell {
  x: number;
  y: number;
  c: number;
  r: number;
  h: number;
  tone: number;
  shade: number;
  near: number;
  bad: boolean;
  loose: number;
  rnd: number[];
  textA: number;
  textB: number;
  textC: number;
}

function buildCells(): Cell[] {
  const height = (r: number, c: number) => {
    const v = grid.h[r]?.[c];
    return v === undefined || v === '.' ? 0 : Number(v) / 9;
  };
  const cells: Cell[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const h = height(r, c);
      // bayangan jatuh ke kanan bawah, dihitung sekali dari peta tinggi
      let shade = 0;
      for (let k = 1; k <= 5; k++) {
        const over = (height(r - k, c - k) - h) * RELIEF - k * 0.75;
        shade = Math.max(shade, clamp01(over / 1.6));
      }
      // garis sel biru hanya tampak di sekitar sosok
      const dx = (c - COLS / 2) / (COLS * 0.5);
      const dy = (r - ROWS * 0.55) / (ROWS * 0.62);
      const rnd = Array.from({ length: 8 }, (_, k) => rand(i + 1, k + 1));
      const pick = (list: number, from: number, v: number) => from + Math.floor(v * list);
      const neat = r === 0 ? (c > 0 && c <= HEADS.length ? NEAT.length + MESSY.length + c - 1 : BLANK) : rnd[5] < 0.72 ? pick(NEAT.length, 0, rnd[6]) : BLANK;
      const bad = rnd[0] < 0.07;
      cells.push({
        c,
        r,
        x: (c - (COLS - 1) / 2) * CELL_W,
        y: (ROWS - 1) / 2 - r,
        h,
        tone: h ? Number(grid.t[r][c]) / 9 : 0,
        shade,
        near: clamp01(1.25 - Math.hypot(dx, dy) * 1.2),
        bad,
        loose: rnd[1] < 0.28 ? 1 : 0.12,
        rnd,
        textA: h ? pick(NEAT.length, 0, rnd[6]) : BLANK,
        textB: bad ? NEAT.length + (rnd[2] < 0.6 ? 0 : 1) : rnd[3] < 0.45 ? pick(MESSY.length - 2, NEAT.length + 2, rnd[4]) : rnd[3] < 0.8 ? pick(NEAT.length, 0, rnd[6]) : BLANK,
        textC: neat,
      });
    }
  }
  return cells;
}

const vertexShader = /* glsl */ `
attribute vec4 aColor;   // rgb sel, a = bayangan
attribute vec4 aInfo;    // indeks teks, kuat teks, kuat garis, sudah berbalik
attribute vec2 aGrid;
varying vec4 vColor;
varying vec4 vInfo;
varying vec2 vGrid;
varying vec2 vLocal;
varying float vFace;     // 1 depan, -1 belakang, 0 sisi
varying vec3 vNormalW;
void main() {
  vColor = aColor;
  vInfo = aInfo;
  vGrid = aGrid;
  vLocal = position.xy / vec2(${CELL_W.toFixed(5)}, 1.0);
  vFace = normal.z;
  mat3 m = mat3(instanceMatrix);
  vNormalW = normalize(m * normal);
  gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
}`;

const fragmentShader = /* glsl */ `
precision highp float;
uniform sampler2D uLabels;
uniform sampler2D uApp;
uniform vec3 uInk;
varying vec4 vColor;
varying vec4 vInfo;
varying vec2 vGrid;
varying vec2 vLocal;
varying float vFace;
varying vec3 vNormalW;
const vec3 L = vec3(-0.42, 0.66, 0.62);
void main() {
  float light = clamp(dot(normalize(vNormalW), L) / 0.62, 0.0, 1.0);
  vec3 col;
  if (vFace > 0.5) {
    col = vColor.rgb;
    vec2 uv = vLocal + 0.5;
    float idx = floor(vInfo.x + 0.5);
    vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
    // teks tetap proporsional: kotak atlas persegi, sel 4:3
    vec2 tuv = vec2(uv.x, (uv.y - 0.5) * 0.75 + 0.5);
    float a = texture2D(uLabels, (vec2(cell.x, 7.0 - cell.y) + tuv) / 8.0).a;
    col = mix(col, uInk, a * vInfo.y);
    vec2 d = (0.5 - abs(vLocal)) * vec2(${CELL_W.toFixed(5)}, 1.0);
    float w = 0.035 + fwidth(vLocal.y) * 0.5;
    float line = 1.0 - smoothstep(w * 0.5, w, min(d.x, d.y));
    bool isBlue = vColor.r < 0.3;
    vec3 lineCol = isBlue ? vec3(0.27, 0.43, 0.98) : col * vec3(0.74, 0.80, 0.94);
    col = mix(col, lineCol, line * vInfo.z);
    col *= mix(vec3(1.0), isBlue ? vec3(0.55, 0.62, 0.74) : vec3(0.62, 0.71, 0.95), vColor.a);
    col *= mix(vec3(0.60, 0.69, 0.95), vec3(1.0), light);
  } else if (vFace < -0.5 || vInfo.w > 0.98) {
    // sisi belakang: sepotong tampilan aplikasi. Sel berputar lewat sumbu x, jadi y lokal terbalik.
    vec2 uv = vec2((vGrid.x + vLocal.x + 0.5) / ${COLS}.0, (${ROWS}.0 - 1.0 - vGrid.y + 0.5 - vLocal.y) / ${ROWS}.0);
    col = texture2D(uApp, uv).rgb * mix(0.62, 1.0, light);
  } else {
    bool isMark = vColor.b < 0.6 && vColor.r > 0.6;
    col = vColor.rgb * mix(isMark ? vec3(0.74, 0.66, 0.5) : vec3(0.30, 0.43, 0.86), vec3(0.76, 0.83, 1.0), light);
    // tepi luar dinding menyatu dengan biru halaman
    if (vColor.r < 0.3) col = mix(vColor.rgb, col, smoothstep(0.0, 0.1, vInfo.z));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

interface View {
  /** piksel per satuan dunia */
  k: number;
  /** titik tengah dinding di layar, piksel */
  cx: number;
  cy: number;
  yaw: number;
  pitch: number;
  x: number;
  y: number;
}

/** Beri giliran ke browser, supaya mulai scene tidak jadi satu tugas panjang yang menahan sentuhan. */
const breathe = () => new Promise<void>((ok) => setTimeout(ok, 0));

async function loadImage(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return createImageBitmap(await res.blob(), { imageOrientation: 'flipY' });
}

/** Mengembalikan fungsi bersih-bersih. `cancelled` dicek di tiap jeda karena halaman bisa sudah ditinggalkan. */
export async function mountSheet(canvas: HTMLCanvasElement, onReady: () => void, cancelled: () => boolean): Promise<(() => void) | undefined> {
  const app = loadImage('/demos/pos-evo/poster.webp');
  app.catch(() => {});
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(new Color(0), 0);
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  await breathe();
  const cells = buildCells();
  await breathe();
  const geometry = new BoxGeometry(CELL_W, 1, 1);
  const labels = labelAtlas(anisotropy, window.innerWidth < 900 ? 1024 : 2048);
  await breathe();
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uLabels: { value: labels }, uApp: { value: null as Texture | null }, uInk: { value: new Vector3(...rgb(C.ink)) } },
  });
  const mesh = new InstancedMesh(geometry, material, N);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  const aColor = new InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(DynamicDrawUsage);
  const aInfo = new InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(DynamicDrawUsage);
  const aGrid = new InstancedBufferAttribute(new Float32Array(N * 2), 2);
  cells.forEach((cell, i) => aGrid.setXY(i, cell.c, cell.r));
  geometry.setAttribute('aColor', aColor);
  geometry.setAttribute('aInfo', aInfo);
  geometry.setAttribute('aGrid', aGrid);
  const scene = new Scene();
  scene.add(mesh);
  const camera = new PerspectiveCamera(FOV, 1, 1, 600);

  const free = () => {
    material.uniforms.uApp.value?.dispose();
    labels.dispose();
    geometry.dispose();
    material.dispose();
    mesh.dispose();
    renderer.dispose();
  };
  try {
    // shader dan tekstur disiapkan satu per satu sebelum frame pertama
    const bitmap = await app;
    const poster = new Texture(bitmap);
    poster.flipY = false;
    poster.colorSpace = NoColorSpace;
    poster.anisotropy = anisotropy;
    poster.needsUpdate = true;
    material.uniforms.uApp.value = poster;
    await renderer.compileAsync(scene, camera);
    if (!cancelled()) {
      renderer.initTexture(labels);
      await breathe();
      renderer.initTexture(poster);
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

  const blue = rgb(C.blue);
  const paper = rgb(C.paper);
  const head = rgb(C.head);
  const mark = rgb(C.mark);

  // ---------- keadaan ----------
  const story = canvas.closest<HTMLElement>('[data-story]')!;
  const figure = story.querySelector<HTMLElement>('[data-figure]')!;
  const steps = [...story.querySelectorAll<HTMLElement>('[data-step]')];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vw = 1;
  let vh = 1;
  let stops: number[] = [0, 1, 2, 3];
  let views: View[] = [];
  let target = 0;
  let s = 0;
  let pulse = calm ? 1 : 0;
  const pointer = new Vector2();
  const hover = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
  let raf = 0;
  let last = 0;
  let visible = true;
  let ready = false;

  const progress = () => {
    const y = window.scrollY;
    if (y <= stops[0]) return 0;
    for (let i = 1; i < stops.length; i++) {
      if (y < stops[i]) return i - 1 + (y - stops[i - 1]) / Math.max(1, stops[i] - stops[i - 1]);
    }
    return stops.length - 1;
  };

  const measure = () => {
    vw = canvas.clientWidth || 1;
    vh = canvas.clientHeight || 1;
    const wide = vw >= 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, wide ? 2 : 1.75));
    renderer.setSize(vw, vh, false);
    const top = story.getBoundingClientRect().top + window.scrollY;
    const fig = figure.getBoundingClientRect();
    const fy = fig.top + window.scrollY - top;
    stops = [top, ...steps.map((el) => {
      const cell = el.querySelector('.step-cell')!.getBoundingClientRect();
      const at = wide ? 0.5 : 0.8;
      return cell.top + window.scrollY + cell.height / 2 - vh * at;
    })];
    const side = Math.min(1.2, vw / vh);
    views = [
      { k: Math.min(fig.height / 40.5, fig.width / 34), cx: fig.left + fig.width * (wide ? 0.52 : 0.5), cy: 0, yaw: -0.24, pitch: 0.04, x: 0, y: 0 },
      { k: wide ? vh / 17 : vw / 15, cx: vw * (wide ? 0.62 : 0.5), cy: vh * (wide ? 0.5 : 0.36), yaw: 0.42, pitch: 0.5, x: 3, y: 2 },
      { k: wide ? vh / 25 : vw / 21, cx: vw * (wide ? 0.62 : 0.5), cy: vh * (wide ? 0.5 : 0.36), yaw: -0.3, pitch: 0.16, x: -4, y: 7 },
      { k: wide ? Math.min((vw * 0.58) / WALL_W, (vh * 0.8) / ROWS) : (vw * 0.94) / WALL_W, cx: vw * (wide ? 0.685 : 0.5), cy: vh * (wide ? 0.53 : 0.4), yaw: wide ? -0.2 * side : 0, pitch: wide ? 0.05 : 0, x: 0, y: 0 },
    ];
    // sosok berdiri di tepi bawah tempatnya, tanpa celah
    views[0].cy = fy + fig.height - (ROWS / 2 - 1.2) * views[0].k;
    target = progress();
  };

  // ---------- satu frame ----------
  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const p = new Vector3();
  const sc = new Vector3();

  // Sosok bertahan sampai teks hero lewat dari layar, supaya teks putih tidak pernah menimpa sel putih.
  const HOLD = 0.6;
  const scenePos = () => (s < 1 ? Math.max(0, (s - HOLD) / (1 - HOLD)) : s);

  const place = (s: number) => {
    const i = Math.min(views.length - 2, Math.floor(s));
    const t = ease(0.12, 0.88, s - i);
    const a = views[i];
    const b = views[i + 1];
    // skala dicampur secara geometris supaya zoom terasa rata
    const k = a.k * Math.pow(b.k / a.k, t);
    const dist = vh / k / (2 * TAN);
    const yaw = mix(a.yaw, b.yaw, t);
    const pitch = mix(a.pitch, b.pitch, t);
    const x = mix(a.x, b.x, t);
    const y = mix(a.y, b.y, t);
    camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y - Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(x, y, 0);
    camera.aspect = vw / vh;
    camera.setViewOffset(vw, vh, vw / 2 - mix(a.cx, b.cx, t), vh / 2 - mix(a.cy, b.cy, t), vw, vh);
    camera.updateMatrixWorld();
  };

  const layout = (s: number) => {
    const portrait = 1 - ease(0.1, 0.5, s);
    for (let i = 0; i < N; i++) {
      const cell = cells[i];
      const r = cell.rnd;
      const toMess = ease(0.12 + r[7] * 0.3, 0.5 + r[7] * 0.35, s);
      const lag = (cell.c / COLS) * 0.28 + r[7] * 0.06;
      const toNeat = ease(1.15 + lag, 1.5 + lag, s);
      const wave = ((cell.c + cell.r) / (COLS + ROWS)) * 0.42;
      const flip = ease(2.08 + wave, 2.42 + wave, s);
      const mess = toMess * (1 - toNeat);

      // denyut sekali saat scene siap, merambat dari dada ke luar
      const dist = Math.hypot(cell.x, cell.y + 12);
      const beat = pulse < 1 ? Math.sin(clamp01((pulse * 2.1 - dist / 36) / 0.7) * Math.PI) : 0;
      const gx = cell.x - hover.x;
      const gy = cell.y - hover.y;
      const near = hover.on * Math.exp(-(gx * gx + gy * gy) / 14) * (1 - flip);

      const up = cell.h * RELIEF * portrait * (1 + beat * 0.28) + near * (cell.h ? 1.7 : 1.1) * (1 - mess * 0.5);
      const j = mess * cell.loose;
      p.set(
        cell.x + (r[1] - 0.5) * 1.6 * j,
        cell.y + (r[2] - 0.5) * 1.3 * j,
        up + r[3] * r[3] * 5.5 * j + Math.sin(flip * Math.PI) * 1.6,
      );
      e.set((r[4] - 0.5) * 1.5 * j + flip * Math.PI, (r[5] - 0.5) * 1.3 * j, (r[6] - 0.5) * 0.9 * j);
      q.setFromEuler(e);
      const g = mix(cell.h ? 0.97 : mix(1, 0.97, toMess), 1.001, flip);
      const depth = mix(8, 0.34, ease(0.1, 0.55, s));
      sc.set(g, g, depth);
      m.compose(p, q, sc);
      // kotak berpusat di tengah, jadi dorong ke belakang supaya muka depannya tepat di z
      const el = m.elements;
      el[12] -= el[8] * 0.5 * (1 - flip);
      el[13] -= el[9] * 0.5 * (1 - flip);
      el[14] -= el[10] * 0.5 * (1 - flip);
      mesh.setMatrixAt(i, m);

      // warna: sosok -> kertas (kuning kalau bermasalah) -> kertas dengan kepala kolom
      const lit = cell.h ? 0.5 + cell.tone * 0.5 : near * 0.3;
      const end = cell.r === 0 || cell.c === 0 ? head : paper;
      const mid = cell.bad ? mark : paper;
      for (let ch = 0; ch < 3; ch++) {
        const from = mix(blue[ch], 1, lit);
        aColor.array[i * 4 + ch] = mix(mix(from, mid[ch], toMess), end[ch], toNeat);
      }
      aColor.array[i * 4 + 3] = cell.shade * portrait * 0.85;
      aInfo.array[i * 4] = toNeat > 0.5 ? cell.textC : toMess > 0.5 ? cell.textB : cell.textA;
      aInfo.array[i * 4 + 1] = mix(0.26, 1, Math.abs(toMess - 0.5) * 2 * (toMess > 0.5 ? 1 : 0)) * (toNeat > 0 && toNeat < 1 ? Math.abs(toNeat - 0.5) * 2 : 1);
      aInfo.array[i * 4 + 2] = mix(cell.h ? 1 : cell.near * 0.4, 1, toMess);
      aInfo.array[i * 4 + 3] = flip;
    }
    mesh.instanceMatrix.needsUpdate = true;
    aColor.needsUpdate = true;
    aInfo.needsUpdate = true;
  };

  const ray = new Raycaster();
  const wall = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3();

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    s += (target - s) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - s) < 0.0004) s = target;
    if (ready && pulse < 1) pulse = Math.min(1, pulse + dt / 1.5);
    hover.on += (hover.want - hover.on) * (1 - Math.exp(-dt * 6));
    hover.x += (hover.tx - hover.x) * (1 - Math.exp(-dt * 12));
    hover.y += (hover.ty - hover.y) * (1 - Math.exp(-dt * 12));
    if (hover.want === 0 && hover.on < 0.004) hover.on = 0;

    const at = scenePos();
    place(at);
    layout(at);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
    const still =
      s === target && pulse >= 1 && Math.abs(hover.want - hover.on) < 0.004 && Math.hypot(hover.tx - hover.x, hover.ty - hover.y) < 0.01;
    // tidak ada yang berubah: berhenti menggambar sampai ada gulir atau kursor
    if (!still) wake();
  };
  const wake = () => {
    if (raf || !visible) return;
    raf = requestAnimationFrame(frame);
  };

  // ---------- masukan ----------
  const onScroll = () => {
    target = progress();
    wake();
  };
  const onMove = (ev: PointerEvent) => {
    if (!visible || ev.pointerType === 'touch') return;
    const r = canvas.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / vw) * 2 - 1, -(((ev.clientY - r.top) / vh) * 2 - 1));
    ray.setFromCamera(pointer, camera);
    if (ray.ray.intersectPlane(wall, hit)) {
      hover.tx = hit.x;
      hover.ty = hit.y;
      hover.want = 1;
      if (hover.on === 0) {
        hover.x = hit.x;
        hover.y = hit.y;
      }
    }
    wake();
  };
  const onLeave = () => {
    hover.want = 0;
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
  resize.observe(story);
  seen.observe(canvas);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  wake();

  return () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    visible = false;
    resize.disconnect();
    seen.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    free();
  };
}
