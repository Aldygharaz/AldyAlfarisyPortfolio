'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BoxGeometry, Color, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { DEMOS, type DemoSlug } from '@/content/demos';
import { acts, clamp01, sceneState } from '@/lib/scene-state';
import { C } from '@/lib/tokens';
import { BUILDINGS, CITY, FLOOR_Y } from './layout';
import { tileTexture, TILE_VARIANTS } from './textures';

type Part = { geo: 'box' | 'cyl' | 'cone'; size: [number, number, number]; pos: [number, number, number]; rot?: [number, number, number]; mat: 'wall' | 'roof' | 'trim' | 'glass' };

// Bangunan low-poly prosedural (PLAN 6.2 fase awal). Fase 4b menggantinya dengan aset Blender bld_*.
const KINDS: Record<string, Part[]> = {
  shop: [
    { geo: 'box', size: [1.3, 0.85, 1.0], pos: [0, 0.425, 0], mat: 'wall' },
    { geo: 'box', size: [1.4, 0.06, 0.5], pos: [0, 0.7, 0.62], rot: [0.35, 0, 0], mat: 'roof' },
    { geo: 'box', size: [0.8, 0.4, 0.02], pos: [0, 0.3, 0.51], mat: 'glass' },
  ],
  office: [
    { geo: 'box', size: [1.1, 1.7, 1.0], pos: [0, 0.85, 0], mat: 'wall' },
    { geo: 'box', size: [0.8, 0.12, 0.6], pos: [0, 1.76, 0], mat: 'roof' },
    { geo: 'box', size: [0.7, 0.9, 0.02], pos: [0, 0.95, 0.51], mat: 'glass' },
  ],
  cafe: [
    { geo: 'box', size: [1.2, 0.95, 1.0], pos: [0, 0.475, 0], mat: 'wall' },
    { geo: 'cyl', size: [0.22, 0.22, 0.05], pos: [0, 0.68, 0.53], rot: [Math.PI / 2, 0, 0], mat: 'roof' },
    { geo: 'box', size: [1.3, 0.08, 1.1], pos: [0, 0.99, 0], mat: 'trim' },
  ],
  spa: [
    { geo: 'box', size: [1.4, 0.7, 1.0], pos: [0, 0.35, 0], mat: 'wall' },
    { geo: 'cone', size: [0.18, 0.45, 6], pos: [-0.5, 0.93, 0.25], mat: 'roof' },
    { geo: 'cone', size: [0.14, 0.35, 6], pos: [0.45, 0.88, 0.2], mat: 'roof' },
    { geo: 'box', size: [0.9, 0.3, 0.02], pos: [0, 0.35, 0.51], mat: 'glass' },
  ],
  tower: [
    { geo: 'box', size: [0.85, 2.5, 0.85], pos: [0, 1.25, 0], mat: 'wall' },
    { geo: 'box', size: [0.75, 0.5, 0.03], pos: [0, 1.9, 0.44], mat: 'glass' },
    { geo: 'box', size: [0.08, 0.5, 0.04], pos: [-0.2, 1.9, 0.46], mat: 'roof' },
    { geo: 'box', size: [0.08, 0.5, 0.04], pos: [0.05, 1.9, 0.46], mat: 'roof' },
    { geo: 'box', size: [0.08, 0.5, 0.04], pos: [0.3, 1.9, 0.46], mat: 'roof' },
  ],
  school: [
    { geo: 'box', size: [1.7, 0.9, 1.0], pos: [0, 0.45, 0], mat: 'wall' },
    { geo: 'cyl', size: [0.62, 0.62, 1.8], pos: [0, 0.9, 0], rot: [0, 0, Math.PI / 2], mat: 'roof' },
    { geo: 'box', size: [0.03, 0.6, 0.03], pos: [0.7, 1.45, 0.3], mat: 'trim' },
    { geo: 'box', size: [0.25, 0.15, 0.02], pos: [0.82, 1.67, 0.3], mat: 'roof' },
  ],
  warehouse: [
    { geo: 'box', size: [1.9, 0.85, 1.2], pos: [0, 0.425, 0], mat: 'wall' },
    { geo: 'box', size: [2.0, 0.08, 1.3], pos: [0, 0.89, 0], mat: 'trim' },
    { geo: 'box', size: [0.3, 0.3, 0.3], pos: [1.2, 0.15, 0.3], mat: 'roof' },
    { geo: 'box', size: [0.26, 0.26, 0.26], pos: [1.2, 0.43, 0.3], rot: [0, 0.4, 0], mat: 'roof' },
    { geo: 'box', size: [0.3, 0.3, 0.3], pos: [1.25, 0.15, -0.1], mat: 'roof' },
  ],
};

function rand(seed: number) {
  const x = Math.sin(seed * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

function Building({ slug, index }: { slug: DemoSlug; index: number }) {
  const b = BUILDINGS[slug];
  const group = useRef<Group>(null);
  const mats = useMemo(
    () => ({
      wall: new MeshStandardMaterial({ color: '#1a2c52', roughness: 0.55, metalness: 0.1, emissive: C.primary, emissiveIntensity: 0 }),
      roof: new MeshStandardMaterial({ color: C.primary, roughness: 0.4, metalness: 0.1, emissive: C.primary, emissiveIntensity: 0.15 }),
      trim: new MeshStandardMaterial({ color: '#2a4272', roughness: 0.5 }),
      glass: new MeshStandardMaterial({ color: '#0b1730', roughness: 0.2, metalness: 0.3, emissive: C.accent, emissiveIntensity: 0.25 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  const glow = useRef(0);

  useFrame((state, dt) => {
    const u = sceneState.u;
    const rise = acts.rise(u);
    const r = clamp01(rise * 1.4 - index * 0.06);
    const e = 1 - Math.pow(1 - r, 3);
    if (!group.current) return;
    group.current.visible = r > 0.001;
    group.current.scale.set(1, Math.max(0.001, e), 1);
    const active = sceneState.active === slug;
    glow.current += ((active ? 1 : 0) - glow.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 6));
    const t = state.clock.elapsedTime;
    mats.wall.emissiveIntensity = glow.current * 0.55;
    mats.roof.emissiveIntensity = 0.15 + glow.current * 1.1;
    // jendela menyala bergiliran pelan
    mats.glass.emissiveIntensity = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.7 + index * 1.7)) + glow.current * 0.8;
  });

  return (
    <group ref={group} position={[b.x, FLOOR_Y + 0.05, b.z]} rotation-y={(rand(index) - 0.5) * 0.4}>
      {KINDS[b.kind].map((p, i) => (
        <mesh key={i} position={p.pos} rotation={p.rot ?? [0, 0, 0]} material={mats[p.mat]}>
          {p.geo === 'box' && <boxGeometry args={p.size} />}
          {p.geo === 'cyl' && <cylinderGeometry args={[p.size[0], p.size[1], p.size[2], p.size[2] > 1 ? 3 : 20]} />}
          {p.geo === 'cone' && <coneGeometry args={[p.size[0], p.size[1], p.size[2]]} />}
        </mesh>
      ))}
    </group>
  );
}

function Fillers({ count }: { count: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const data = useMemo(() => {
    const spots: { x: number; z: number; h: number; w: number; d: number; delay: number }[] = [];
    const taken = Object.values(BUILDINGS);
    let i = 0;
    while (spots.length < count && i < 400) {
      i++;
      const x = CITY.x + (rand(i) - 0.5) * 12;
      const z = CITY.z + (rand(i + 50) - 0.5) * 8;
      if (taken.some((b) => Math.abs(b.x - x) < 1.3 && Math.abs(b.z - z) < 1.1)) continue;
      if (spots.some((s) => Math.abs(s.x - x) < 0.7 && Math.abs(s.z - z) < 0.6)) continue;
      spots.push({ x, z, h: 0.2 + rand(i + 9) * 0.9, w: 0.35 + rand(i + 3) * 0.35, d: 0.3 + rand(i + 4) * 0.3, delay: rand(i + 7) });
    }
    return spots;
  }, [count]);
  const { geo, mat } = useMemo(
    () => ({ geo: new BoxGeometry(1, 1, 1), mat: new MeshStandardMaterial({ color: '#16264a', roughness: 0.6, emissive: new Color(C.accent), emissiveIntensity: 0.04 }) }),
    [],
  );
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  const o = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const rise = acts.rise(sceneState.u);
    if (!mesh.current) return;
    mesh.current.visible = rise > 0.001;
    data.forEach((s, i) => {
      const r = clamp01(rise * 1.3 - s.delay * 0.3);
      const h = Math.max(0.001, s.h * (1 - Math.pow(1 - r, 3)));
      o.position.set(s.x, FLOOR_Y + 0.05 + h / 2, s.z);
      o.scale.set(s.w, h, s.d);
      o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geo, mat, data.length]} frustumCulled={false} />;
}

/** Tile terakhir jatuh ke tempatnya lalu diam (babak 7). */
function LastTile() {
  const mesh = useRef<Mesh>(null);
  const mat = useMemo(() => {
    const map = tileTexture(TILE_VARIANTS[0]);
    return new MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.7 });
  }, []);
  useEffect(() => () => { mat.map?.dispose(); mat.dispose(); }, [mat]);
  useFrame(() => {
    const f = acts.lastTile(sceneState.u);
    if (!mesh.current) return;
    mesh.current.visible = f > 0.001;
    // jatuh dengan pantulan kecil
    const fall = f < 0.8 ? Math.pow(f / 0.8, 2) : 1 - Math.sin(((f - 0.8) / 0.2) * Math.PI) * 0.04;
    mesh.current.position.set(CITY.x + 0.4, FLOOR_Y + 0.2 + (1 - fall) * 7, CITY.z + 1.2);
    mesh.current.rotation.set(-Math.PI / 2 + (1 - f) * 1.2, 0, (1 - f) * 0.8);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <boxGeometry args={[1, 0.6, 0.05]} />
    </mesh>
  );
}

export function City({ fillers }: { fillers: number }) {
  return (
    <group>
      {DEMOS.map((d, i) => (
        <Building key={d.slug} slug={d.slug} index={i} />
      ))}
      <Fillers count={fillers} />
      <LastTile />
    </group>
  );
}
