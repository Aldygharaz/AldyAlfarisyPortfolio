'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';
import { acts, lerp, sceneState } from '@/lib/scene-state';
import { C } from '@/lib/tokens';
import { bosPlacement, FLOOR_Y } from './layout';
import { scenePoints } from './scene-points';
import { armTexture, radialTexture, silhouetteTexture } from './textures';

/**
 * Bos di dalam scene. Fase 2: siluet placeholder + lengan yang terjulur mengikuti scroll.
 * Fase 2b: ganti dengan urutan gambar asli (PLAN 6.5), titik telapak tetap dari scenePoints.palm.
 */
export function Operator({ mobile }: { mobile: boolean }) {
  const b = bosPlacement(mobile);
  const H = b.height;
  const W = (H * 400) / 560;
  const group = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const arm = useRef<Group>(null);
  const glow = useRef<Mesh>(null);

  const assets = useMemo(() => {
    const armLen = W * 0.8;
    const armGeo = new PlaneGeometry(armLen, armLen * 0.3);
    armGeo.translate(-armLen / 2, 0, 0); // pivot di bahu (ujung kanan)
    return {
      body: new MeshBasicMaterial({ map: silhouetteTexture(), transparent: true, depthWrite: false, toneMapped: false }),
      arm: new MeshBasicMaterial({ map: armTexture(), transparent: true, toneMapped: false }),
      glow: new MeshBasicMaterial({ map: radialTexture(C.primary), transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false }),
      shadow: new MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.9)'), transparent: true, depthWrite: false }),
      armGeo,
      armLen,
    };
  }, [W]);

  // bahu kanan Bos = kiri penonton, dalam koordinat lokal grup (titik tengah bawah siluet di y=0)
  const shoulder = useMemo(() => new Vector3(-W * 0.24, H * 0.57, 0.02), [W, H]);
  const tip = useMemo(() => new Vector3(), []);

  useFrame((state) => {
    const u = sceneState.u;
    const t = state.clock.elapsedTime;
    const fade = acts.bosFade(u);
    const reach = acts.reach(u);
    if (!group.current || !body.current || !arm.current) return;
    group.current.visible = fade > 0.01;
    assets.body.opacity = fade;
    // lengan baru tampil saat mulai terjulur; saat diam siluet badan sudah cukup
    assets.arm.opacity = fade * Math.min(1, reach * 12);
    arm.current.visible = reach > 0.005;
    assets.glow.opacity = (0.28 + Math.sin(t * 0.9) * 0.06) * fade;
    assets.shadow.opacity = 0.7 * fade;
    // napas pelan: skala dada sekitar 0,5 persen, siklus 4 detik
    body.current.scale.y = 1 + Math.sin((t * Math.PI * 2) / 4) * 0.005;
    // lengan: dari menggantung ke depan dengan telapak terbuka
    const e = reach * reach * (3 - 2 * reach);
    arm.current.rotation.z = lerp(0.9, -0.12, e);
    arm.current.position.z = lerp(0.02, 0.35, e);
    const s = lerp(0.9, 1.12, e);
    arm.current.scale.set(s, s, 1);
    // titik telapak di dunia untuk kartu karya
    tip.set(-assets.armLen * 0.9, 0, 0);
    arm.current.localToWorld(tip);
    scenePoints.palm.copy(tip);
  });

  return (
    <group ref={group} position={[b.x, FLOOR_Y, b.z]}>
      <mesh ref={glow} material={assets.glow} position={[0, H * 0.62, -0.3]}>
        <planeGeometry args={[W * 2.4, H * 1.6]} />
      </mesh>
      <mesh material={assets.shadow} rotation-x={-Math.PI / 2} position={[0, 0.01, 0.1]}>
        <planeGeometry args={[W * 1.3, W * 0.5]} />
      </mesh>
      <mesh ref={body} material={assets.body} position={[0, H / 2 - 0.05, 0]}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <group ref={arm} position={shoulder}>
        <mesh geometry={assets.armGeo} material={assets.arm} />
      </group>
    </group>
  );
}
