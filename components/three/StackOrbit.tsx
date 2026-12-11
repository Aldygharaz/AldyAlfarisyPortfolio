'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Group, Sprite, SpriteMaterial } from 'three';
import { STACK } from '@/content/stack';
import { acts, sceneState } from '@/lib/scene-state';
import { bosPlacement, FLOOR_Y } from './layout';
import { badgeTexture } from './textures';

const RINGS = [
  { r: 1.55, tilt: 0.35, speed: 0.16, phase: 0 },
  { r: 1.95, tilt: -0.25, speed: -0.11, phase: 1.3 },
  { r: 2.35, tilt: 0.12, speed: 0.08, phase: 2.6 },
];

/** Tech stack mengorbit pelan di belakang dan samping kepala Bos, tidak melintas di depan wajah (PLAN 6.6, 13). */
export function StackOrbit({ mobile }: { mobile: boolean }) {
  const b = bosPlacement(mobile);
  const center: [number, number, number] = [b.x + (mobile ? 0 : 0.35), FLOOR_Y + b.height * 0.8, b.z - 0.5];
  const items = useMemo(() => {
    const list = STACK.filter((s) => !mobile || s.mobile);
    return list.map((s, i) => {
      const { texture, aspect } = badgeTexture(s.name);
      const ring = RINGS[i % RINGS.length];
      const perRing = Math.ceil(list.length / RINGS.length);
      const slot = Math.floor(i / RINGS.length);
      return {
        name: s.name,
        material: new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
        aspect,
        ring,
        angle: ring.phase + (slot / perRing) * Math.PI * 2,
        bob: Math.random() * Math.PI * 2,
      };
    });
  }, [mobile]);
  const group = useRef<Group>(null);
  const sprites = useRef<(Sprite | null)[]>([]);
  const spin = useRef(0);

  useFrame((state, dt) => {
    const u = sceneState.u;
    const fade = acts.orbitFade(u);
    if (!group.current) return;
    group.current.visible = fade > 0.01;
    // orbit naik sebentar saat tangan terjulur, lalu tenang lagi
    const reach = acts.reach(u);
    const boost = 1 + 2.2 * Math.sin(Math.PI * reach);
    spin.current += Math.min(dt, 0.1) * boost;
    const t = state.clock.elapsedTime;
    const h = mobile ? 0.22 : 0.21;
    items.forEach((it, i) => {
      const s = sprites.current[i];
      if (!s) return;
      const a = it.angle + spin.current * it.ring.speed;
      const x = Math.cos(a) * it.ring.r * (mobile ? 0.85 : 0.78);
      const y = Math.sin(a) * it.ring.r * 0.55 + x * it.ring.tilt + Math.sin(t * 0.8 + it.bob) * 0.06;
      // selalu di belakang bidang Bos
      const z = -0.25 - (0.5 + 0.5 * Math.sin(a)) * 0.9;
      s.position.set(x, y, z);
      s.scale.set(h * it.aspect, h, 1);
      it.material.opacity = fade;
    });
  });

  return (
    <group ref={group} position={center}>
      {items.map((it, i) => (
        <sprite key={it.name} ref={(el) => { sprites.current[i] = el; }} material={it.material} />
      ))}
    </group>
  );
}
