'use client';

import { useEffect, useRef } from 'react';

/**
 * Memuat scene setelah halaman tampil. Kelas want-3d dipasang skrip di app/layout.tsx sebelum paint.
 * Kalau WebGL tidak ada atau chunk gagal dimuat, kelas itu dicabut dan gambar diam yang dipakai.
 */
export function SheetCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('want-3d')) return;
    let dispose: (() => void) | undefined;
    let gone = false;
    const start = () => {
      import('./sheet-scene')
        .then(async ({ mountSheet }) => {
          if (gone || !canvas.current) return;
          const stop = await mountSheet(canvas.current, () => root.classList.add('has-3d'), () => gone);
          if (gone) stop?.();
          else dispose = stop;
        })
        .catch(() => root.classList.remove('want-3d', 'has-3d'));
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      gone = true;
      window.removeEventListener('load', start);
      dispose?.();
      root.classList.remove('has-3d');
    };
  }, []);

  return <canvas ref={canvas} />;
}
