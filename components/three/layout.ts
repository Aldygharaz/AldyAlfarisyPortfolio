import { CatmullRomCurve3, Vector3 } from 'three';
import type { DemoSlug } from '@/content/demos';

export const FLOOR_Y = -2.2;
export const CITY = { x: 0, z: -20 };

export function bosPlacement(mobile: boolean) {
  return mobile ? { x: 0, z: 0, height: 3.3 } : { x: 2.4, z: 0, height: 3.4 };
}

/** Posisi bangunan demo di kota (koordinat dunia, di atas lantai). */
export const BUILDINGS: Record<DemoSlug, { x: number; z: number; kind: string }> = {
  'pos-evo': { x: -3.6, z: -16.6, kind: 'shop' },
  accounting: { x: 0, z: -16.2, kind: 'office' },
  hrms: { x: 3.6, z: -17, kind: 'cafe' },
  sanctuary: { x: -4.2, z: -21.2, kind: 'spa' },
  crm: { x: 0.4, z: -20.6, kind: 'tower' },
  lms: { x: 4.2, z: -21.8, kind: 'school' },
  kavana: { x: -1.4, z: -24.8, kind: 'warehouse' },
};

type Key = [u: number, pos: [number, number, number], look: [number, number, number]];

// Jalur kamera menyambung (PLAN 6.1). Titik ke-i dilewati tepat pada u ke-i.
const SHARED: Key[] = [
  [0.24, [0.4, 0.8, -4], [0, 0.4, -12]],
  [0.34, [0, 3.6, -8.5], [0, -2, -18]],
  [0.45, [3.6, 4.6, -11], [0, -1.6, -19.6]],
  [0.56, [-3.2, 4.2, -13.6], [0, -1.6, -20.6]],
  [0.66, [-1, 7, -9], [0, -1, -21]],
  [0.8, [0, 11, -6], [0, 0, -24]],
  [0.9, [0, 9, -9], [0, -1, -20]],
  [1, [0, 8, -11], [0, -1.6, -20]],
];

const DESKTOP: Key[] = [
  [0, [0.9, 0.5, 7.6], [0.9, 0.3, 0]],
  [0.1, [1.0, 0.6, 6.6], [1.2, 0.5, 0]],
  [0.17, [0.6, 0.8, 2.6], [0.4, 0.6, -4]],
  ...SHARED,
];

const MOBILE: Key[] = [
  [0, [0, 0.9, 10.5], [0, 1.9, 0]],
  [0.1, [0, 1.0, 9.2], [0, 1.3, 0]],
  [0.17, [-0.9, 0.9, 3.4], [-0.4, 0.6, -4]],
  ...SHARED.map(([u, p, l]) => [u, [p[0] * 0.8, p[1] + 1.2, p[2] + 2.2], l] as Key),
];

export function buildCameraPath(mobile: boolean) {
  const keys = mobile ? MOBILE : DESKTOP;
  const pos = new CatmullRomCurve3(keys.map((k) => new Vector3(...k[1])), false, 'centripetal');
  const look = new CatmullRomCurve3(keys.map((k) => new Vector3(...k[2])), false, 'centripetal');
  const us = keys.map((k) => k[0]);
  /** u (0..1) -> parameter kurva sehingga titik ke-i tercapai tepat di us[i] */
  const param = (u: number) => {
    const n = us.length - 1;
    if (u <= us[0]) return 0;
    for (let i = 1; i <= n; i++) {
      if (u <= us[i]) return (i - 1 + (u - us[i - 1]) / (us[i] - us[i - 1])) / n;
    }
    return 1;
  };
  return { pos, look, param };
}
