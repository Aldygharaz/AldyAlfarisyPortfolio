'use client';

import { Canvas } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { sceneState } from '@/lib/scene-state';
import { startScrollProgress } from '@/lib/scroll-progress';
import { C } from '@/lib/tokens';
import { CameraRig } from './CameraRig';
import { City } from './City';
import { Ground } from './Ground';
import { Operator } from './Operator';
import { SpreadsheetTiles } from './SpreadsheetTiles';
import { StackOrbit } from './StackOrbit';
import { WorkCards } from './WorkCards';

/** Satu Canvas bersama untuk seluruh beranda, fixed di belakang konten (PLAN 6.1). */
export default function Experience({ onReady }: { onReady: () => void }) {
  const [mobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [frameloop, setFrameloop] = useState<'always' | 'never'>('always');

  useEffect(() => startScrollProgress(), []);

  useEffect(() => {
    const onVis = () => setFrameloop(document.hidden ? 'never' : 'always');
    document.addEventListener('visibilitychange', onVis);
    // kursor (desktop pointer halus saja)
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    // kartu demo di DOM menyalakan bangunannya: hover, fokus keyboard, atau tap
    const cards = Array.from(document.querySelectorAll<HTMLElement>('.demo-card[data-demo]'));
    const offs = cards.map((el) => {
      const slug = el.dataset.demo!;
      const on = () => { sceneState.active = slug; };
      const off = () => { if (sceneState.active === slug) sceneState.active = null; };
      el.addEventListener('pointerenter', on);
      el.addEventListener('pointerleave', off);
      el.addEventListener('focusin', on);
      el.addEventListener('focusout', off);
      el.addEventListener('touchstart', on, { passive: true });
      return () => {
        el.removeEventListener('pointerenter', on);
        el.removeEventListener('pointerleave', off);
        el.removeEventListener('focusin', on);
        el.removeEventListener('focusout', off);
        el.removeEventListener('touchstart', on);
      };
    });
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      offs.forEach((f) => f());
    };
  }, []);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !mobile, powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: mobile ? 52 : 42, near: 0.1, far: 80, position: [0.9, 0.5, 7.6] }}
      onCreated={({ gl }) => {
        gl.setClearColor(C.bg);
        onReady();
      }}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <fog attach="fog" args={[C.bg, 12, 46]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#4a7bff', '#060b16', 0.6]} />
      <directionalLight position={[6, 10, 6]} intensity={1.6} color="#dfe9ff" />
      <pointLight position={[3.6, 1.6, -1.2]} intensity={6} distance={6} color={C.accent} />
      <CameraRig mobile={mobile} />
      <Ground dust={mobile ? 120 : 360} />
      <Operator mobile={mobile} />
      <StackOrbit mobile={mobile} />
      <WorkCards mobile={mobile} />
      <SpreadsheetTiles count={mobile ? 40 : 120} />
      <City fillers={mobile ? 14 : 28} />
    </Canvas>
  );
}
