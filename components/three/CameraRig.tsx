'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { PerspectiveCamera, Vector3 } from 'three';
import { sceneState } from '@/lib/scene-state';
import { buildCameraPath } from './layout';

const tmpPos = new Vector3();
const tmpLook = new Vector3();

export function CameraRig({ mobile }: { mobile: boolean }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const path = useMemo(() => buildCameraPath(mobile), [mobile]);
  const look = useRef(new Vector3());
  const par = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.1);
    // damping supaya tidak kaku saat scroll cepat
    sceneState.u += (sceneState.target - sceneState.u) * (1 - Math.exp(-d * 4.5));
    sceneState.idle += d;
    const t = path.param(sceneState.u);
    path.pos.getPoint(t, tmpPos);
    path.look.getPoint(t, tmpLook);

    // kamera tidak pernah diam total (PLAN 6.7)
    const time = state.clock.elapsedTime;
    tmpPos.x += Math.sin(time * 0.35) * 0.06;
    tmpPos.y += Math.sin(time * 0.5 + 1.3) * 0.05;

    // parallax kursor maksimal sekitar 3 derajat (desktop)
    par.current.x += (sceneState.pointer.x - par.current.x) * (1 - Math.exp(-d * 3));
    par.current.y += (sceneState.pointer.y - par.current.y) * (1 - Math.exp(-d * 3));
    const dist = tmpPos.distanceTo(tmpLook);
    const k = Math.tan((3 * Math.PI) / 180) * dist;
    tmpLook.x += par.current.x * k;
    tmpLook.y += par.current.y * k * 0.6;

    camera.position.copy(tmpPos);
    look.current.copy(tmpLook);
    camera.lookAt(look.current);
  });
  return null;
}
