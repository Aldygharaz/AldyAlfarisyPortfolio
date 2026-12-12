'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const Experience = dynamic(() => import('./Experience'), { ssr: false });

/** Kapan 3D boleh jalan. Selain itu, situs tetap utuh dengan versi DOM (PLAN 2.5, 6.4 "Tanpa 3D"). */
function canRun3D() {
  const query = new URLSearchParams(location.search);
  if (query.has('no3d')) return false;
  // ?3d = pengunjung meminta 3D secara eksplisit, mengalahkan reduced motion dan hemat data
  if (!query.has('3d')) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return false;
  }
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

/** Memuat chunk 3D setelah halaman tampil dan browser senggang, supaya H1 tetap elemen LCP. */
export function ExperienceLoader() {
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!canRun3D()) return;
    let idle = 0;
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle = ric(() => setGo(true), { timeout: 2500 } as IdleRequestOptions) as number;
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, []);
  if (!go) return null;
  return (
    <div className="three-layer" aria-hidden="true">
      <Experience onReady={() => document.documentElement.classList.add('has-3d')} />
    </div>
  );
}
