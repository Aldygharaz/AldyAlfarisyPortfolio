'use client';

import { useEffect, useRef } from 'react';

/** Level 1 sampai 1000 sesuai progres gulir, tampil seperti kotak nama sel di spreadsheet. */
export function LevelCell() {
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (num.current) num.current.textContent = String(Math.round(1 + p * 999));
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
  }, []);

  return (
    <span aria-hidden="true" className="sel inline-flex h-7 w-[5.4rem] items-center justify-between px-2 text-sm font-semibold tabular-nums">
      <span>LVL</span>
      <span ref={num}>1</span>
    </span>
  );
}
