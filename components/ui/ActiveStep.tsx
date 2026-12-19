'use client';

import { useEffect } from 'react';

/** Menandai langkah yang sedang dibaca (data-on) supaya kotak seleksi pindah ke sana. */
export function ActiveStep({ within }: { within: string }) {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>(`${within} [data-step-item]`)];
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best: HTMLElement | undefined;
      let least = Infinity;
      for (const el of items) {
        const r = el.getBoundingClientRect();
        const far = Math.abs((r.top + r.bottom) / 2 - mid);
        if (far < least) [least, best] = [far, el];
      }
      for (const el of items) el.toggleAttribute('data-on', el === best);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [within]);
  return null;
}
