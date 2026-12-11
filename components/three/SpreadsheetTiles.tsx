'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BoxGeometry, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, Quaternion, Vector3 } from 'three';
import { acts, clamp01, sceneState } from '@/lib/scene-state';
import { CITY, FLOOR_Y } from './layout';
import { tileTexture, TILE_VARIANTS } from './textures';

const TILE_W = 1;
const TILE_H = 0.6;

function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface Tile {
  messyPos: Vector3;
  messyQuat: Quaternion;
  gridPos: Vector3;
  gridQuat: Quaternion;
  delay: number;
  wobble: number;
}

/** Awan tile spreadsheet berantakan yang mengunci jadi grid lantai kota (PLAN 4.1 babak 3 sampai 5). */
export function SpreadsheetTiles({ count }: { count: number }) {
  const cols = count >= 100 ? 12 : 8;
  const meshes = useRef<(InstancedMesh | null)[]>([]);

  const { groups, geometry, materials } = useMemo(() => {
    const geometry = new BoxGeometry(TILE_W, TILE_H, 0.04);
    const materials = TILE_VARIANTS.map((v) => {
      const map = tileTexture(v);
      return new MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.7, metalness: 0.05 });
    });
    const rows = Math.ceil(count / cols);
    const flat = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
    const groups: Tile[][] = TILE_VARIANTS.map(() => []);
    for (let i = 0; i < count; i++) {
      const r1 = rand(i + 1), r2 = rand(i + 7.3), r3 = rand(i + 13.1), r4 = rand(i + 21.7);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const tile: Tile = {
        messyPos: new Vector3((r1 - 0.5) * 11, -1.4 + r2 * 4.6, -6 - r3 * 12),
        messyQuat: new Quaternion().setFromEuler(new Euler((r2 - 0.5) * 1.4, (r3 - 0.5) * 1.6, (r4 - 0.5) * 0.9)),
        gridPos: new Vector3(CITY.x + (col - (cols - 1) / 2) * (TILE_W + 0.05), FLOOR_Y + 0.03, CITY.z + (row - (rows - 1) / 2) * (TILE_H + 0.05)),
        gridQuat: flat,
        delay: rand(i + 3.9) * 0.45,
        wobble: rand(i + 5.5) * Math.PI * 2,
      };
      // varian: sebagian besar angka biasa, sedikit error dan sel kuning
      const v = r4 < 0.1 ? 1 : r4 < 0.18 ? 4 : r4 < 0.4 ? 2 : r4 < 0.7 ? 3 : 0;
      groups[v].push(tile);
    }
    return { groups, geometry, materials };
  }, [count, cols]);

  useEffect(() => () => { geometry.dispose(); materials.forEach((m) => { m.map?.dispose(); m.dispose(); }); }, [geometry, materials]);

  const o = useMemo(() => new Object3D(), []);
  const q = useMemo(() => new Quaternion(), []);
  const m = useMemo(() => new Matrix4(), []);
  void m;

  useFrame((state) => {
    const u = sceneState.u;
    const t = state.clock.elapsedTime;
    const lock = acts.lock(u);
    // babak 1: samar jauh di belakang; makin jelas saat kamera mendekat
    const dim = 0.22 + 0.78 * acts.messy(u);
    materials.forEach((mt, i) => {
      mt.color.setScalar(dim);
      if (i !== 1 && i !== 4) mt.emissiveIntensity = 0.55 * dim;
    });
    // sel error berkedip samar, lalu tenang setelah terkunci
    materials[1].emissiveIntensity = (0.45 + (0.5 + 0.5 * Math.sin(t * 3.2)) * 0.45 * (1 - lock)) * dim;
    materials[4].emissiveIntensity = (0.35 * (1 - lock) + 0.15) * dim;
    groups.forEach((tiles, gi) => {
      const mesh = meshes.current[gi];
      if (!mesh) return;
      tiles.forEach((tl, i) => {
        const li = clamp01((lock - tl.delay * 0.6) / 0.55);
        const e = li * li * (3 - 2 * li);
        o.position.lerpVectors(tl.messyPos, tl.gridPos, e);
        // melayang pelan selama masih berantakan
        o.position.y += Math.sin(t * 0.6 + tl.wobble) * 0.12 * (1 - e);
        q.copy(tl.messyQuat).slerp(tl.gridQuat, e);
        o.quaternion.copy(q);
        if (e < 1) o.rotateZ(Math.sin(t * 0.3 + tl.wobble) * 0.05 * (1 - e));
        // kilatan saat mengunci
        const flash = Math.sin(Math.PI * clamp01((li - 0.85) / 0.15));
        o.scale.setScalar(1 + flash * 0.06);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      {groups.map((tiles, gi) => (
        <instancedMesh
          key={gi}
          ref={(el) => { meshes.current[gi] = el; }}
          args={[geometry, materials[gi], Math.max(1, tiles.length)]}
          count={tiles.length}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
