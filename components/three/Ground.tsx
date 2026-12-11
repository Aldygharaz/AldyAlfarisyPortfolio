'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three';
import { acts, sceneState } from '@/lib/scene-state';
import { C } from '@/lib/tokens';
import { FLOOR_Y } from './layout';

/** Lantai navy sedikit mengilap, grid samar, dan debu cahaya di langit. */
export function Ground({ dust }: { dust: number }) {
  const points = useRef<Points>(null);
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    const p = new Float32Array(dust * 3);
    for (let i = 0; i < dust; i++) {
      p[i * 3] = (Math.random() - 0.5) * 40;
      p[i * 3 + 1] = FLOOR_Y + 1 + Math.random() * 16;
      p[i * 3 + 2] = 6 - Math.random() * 40;
    }
    g.setAttribute('position', new BufferAttribute(p, 3));
    return g;
  }, [dust]);
  const mat = useMemo(
    () => new PointsMaterial({ color: C.accent, size: 0.05, transparent: true, opacity: 0.45, depthWrite: false, blending: AdditiveBlending }),
    [],
  );
  useFrame((state) => {
    if (!points.current) return;
    const t = state.clock.elapsedTime;
    points.current.position.y = Math.sin(t * 0.1) * 0.3;
    points.current.rotation.y = t * 0.01;
    mat.opacity = 0.3 + 0.25 * acts.rise(sceneState.u);
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, -12]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#0a1322" roughness={0.42} metalness={0.35} />
      </mesh>
      <gridHelper args={[120, 120, C.grid, C.grid]} position={[0, FLOOR_Y + 0.005, -12]} />
      <points ref={points} geometry={geo} material={mat} />
    </group>
  );
}
