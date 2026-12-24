import { BufferAttribute, BufferGeometry, LinearMipmapLinearFilter, SRGBColorSpace, Texture } from 'three';

/* Alat bersama untuk model yang cahayanya sudah dipanggang (scripts/shop): dipakai shop-scene.ts dan how-scene.ts. */
export const breathe = () => new Promise<void>((ok) => setTimeout(ok, 0));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Bagian perjalanan dari a sampai b, dihaluskan di kedua ujungnya. */
export const part = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export async function picture(url: string, aniso: number) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  const t = new Texture(await createImageBitmap(await res.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }));
  t.flipY = false;
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/** Selisih antar titik dengan zigzag, byte rendah dan tinggi terpisah: kebalikan dari pisah() di panggang.py */
const unpack = (u8: Uint8Array, at: number, n: number, k: number, size: number, shift = 0) => {
  const out = new Int16Array(n * size);
  for (let c = 0; c < k; c++) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const j = at + c * n + i;
      const z = u8[j] | (u8[j + n * k] << 8);
      v = ((v + ((z >>> 1) ^ -(z & 1))) << 16) >> 16;
      out[i * size + c] = v << shift;
    }
  }
  return out;
};

export async function model(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  const bin = await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const u8 = new Uint8Array(bin);
  const n = new DataView(bin).getUint32(0, true);
  const info = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + n))) as { rooms: [number, number][]; screens: [number, number, number, number, number][] };
  let at = 4 + n;
  const shapes = info.rooms.map(([count, indices]) => {
    const start = at;
    at += count * 10 + indices * 2;
    return () => {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(unpack(u8, start, count, 3, 4, 2), 4, true));
      g.setAttribute('uv', new BufferAttribute(new Uint16Array(unpack(u8, start + count * 6, count, 2, 2, 3).buffer), 2, true));
      g.setIndex(new BufferAttribute(new Uint16Array(unpack(u8, start + count * 10, indices, 1, 1).buffer), 1));
      return g;
    };
  });
  return { shapes, screens: info.screens };
}
