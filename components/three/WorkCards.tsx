'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, DoubleSide, Group, MeshBasicMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { DEMOS } from '@/content/demos';
import { acts, clamp01, lerp, sceneState, smoothstep } from '@/lib/scene-state';
import { C } from '@/lib/tokens';
import { bosPlacement, BUILDINGS, FLOOR_Y } from './layout';
import { scenePoints } from './scene-points';

const CARD_W = 0.84;
const CARD_H = 0.525;
const a = new Vector3();
const bz = new Vector3();
const c1 = new Vector3();
const c2 = new Vector3();
const p = new Vector3();

function bezier(out: Vector3, p0: Vector3, p1: Vector3, p2: Vector3, t: number) {
  const m = 1 - t;
  return out.set(
    m * m * p0.x + 2 * m * t * p1.x + t * t * p2.x,
    m * m * p0.y + 2 * m * t * p1.y + t * t * p2.y,
    m * m * p0.z + 2 * m * t * p1.z + t * t * p2.z,
  );
}

/** 7 kartu karya terbang dari telapak tangan, membentuk busur, lalu mendarat di bangunannya (PLAN 6.6). */
export function WorkCards({ mobile }: { mobile: boolean }) {
  const b = bosPlacement(mobile);
  const groups = useRef<(Group | null)[]>([]);
  const cards = useMemo(() => {
    const n = DEMOS.length;
    return DEMOS.map((d, i) => {
      // busur di depan dan atas Bos
      const ang = Math.PI * (mobile ? 0.12 + (0.76 * i) / (n - 1) : 0.08 + (0.84 * i) / (n - 1));
      const R = mobile ? 1.55 : 2.05;
      const arc = new Vector3(
        b.x - (mobile ? 0 : 0.7) + Math.cos(ang) * R * -1,
        FLOOR_Y + b.height * (mobile ? 0.92 : 0.8) + Math.sin(ang) * R * 0.62,
        b.z + 1.5 + Math.sin(ang) * 0.5,
      );
      const bld = BUILDINGS[d.slug];
      const land = new Vector3(bld.x, FLOOR_Y + 2.35, bld.z);
      const face = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: DoubleSide });
      const frame = new MeshBasicMaterial({ color: C.grid, toneMapped: false, side: DoubleSide });
      return { d, arc, land, face, frame, seed: i * 0.37 };
    });
  }, [mobile, b.x, b.z, b.height]);

  useEffect(() => {
    const loader = new TextureLoader();
    cards.forEach((c) => {
      loader.load(c.d.poster800, (t) => {
        t.colorSpace = SRGBColorSpace;
        c.face.map = t;
        c.face.needsUpdate = true;
      });
    });
    return () => cards.forEach((c) => { c.face.map?.dispose(); c.face.dispose(); c.frame.dispose(); });
  }, [cards]);

  const accent = useMemo(() => new Color(C.accent), []);
  const grid = useMemo(() => new Color(C.grid), []);

  useFrame((state) => {
    const u = sceneState.u;
    const t = state.clock.elapsedTime;
    const out = acts.cardsOut(u);
    const travel = smoothstep(0.17, 0.5, u);
    const settle = acts.land(u);
    cards.forEach((c, i) => {
      const g = groups.current[i];
      if (!g) return;
      const pi = clamp01(out * 1.55 - i * 0.08);
      const e = pi * pi * (3 - 2 * pi);
      g.visible = pi > 0.001;
      if (!g.visible) return;
      // fase 1: telapak -> busur
      a.copy(scenePoints.palm);
      c1.set((a.x + c.arc.x) / 2, Math.max(a.y, c.arc.y) + 0.6, a.z + 1.4);
      bezier(p, a, c1, c.arc, e);
      // melayang di busur
      p.y += Math.sin(t * 1.1 + c.seed * 5) * 0.04 * e;
      // fase 2: busur -> kota, ikut terbawa kamera
      if (travel > 0) {
        bz.copy(c.arc);
        c2.set(lerp(c.arc.x, c.land.x, 0.5), 5.2 - i * 0.1, lerp(c.arc.z, c.land.z, 0.55));
        const tr = clamp01(travel * 1.2 - i * 0.03);
        bezier(a, bz, c2, c.land, tr * tr * (3 - 2 * tr));
        p.copy(a);
        p.y += Math.sin(t * 0.9 + c.seed * 4) * 0.05;
      }
      g.position.copy(p);
      const spin = (1 - e) * Math.PI * 0.9 + (travel > 0 && travel < 1 ? Math.sin(travel * Math.PI) * 0.6 : 0);
      g.rotation.set(0, spin, Math.sin(t * 0.7 + c.seed) * 0.03);
      const active = sceneState.active === c.d.slug;
      const sc = lerp(0.15, 1, e) * lerp(1, 0.8, settle) * (active ? 1.12 : 1);
      g.scale.setScalar(sc);
      // papan nama menghadap kamera setelah mendarat
      if (settle > 0) g.quaternion.slerp(state.camera.quaternion, settle);
      c.frame.color.copy(active ? accent : grid);
    });
  });

  return (
    <group>
      {cards.map((c, i) => (
        <group key={c.d.slug} ref={(el) => { groups.current[i] = el; }}>
          <mesh material={c.frame} position-z={-0.004}>
            <planeGeometry args={[CARD_W + 0.06, CARD_H + 0.06]} />
          </mesh>
          <mesh material={c.face}>
            <planeGeometry args={[CARD_W, CARD_H]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
