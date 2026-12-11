'use client';

import { useEffect, useRef } from 'react';

/** Bar XP tipis di tepi kiri layar, LVL 1 sampai LVL 1000 sesuai progres scroll (PLAN 4.1). */
export function XpBar({ label }: { label: string }) {
  const fill = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      if (fill.current) fill.current.style.transform = `scaleY(${p})`;
      if (num.current) num.current.textContent = String(Math.max(1, Math.round(1 + p * 999)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" title={label} className="pointer-events-none fixed bottom-6 left-3 top-24 z-30 hidden w-8 flex-col items-center gap-2 sm:flex md:left-5">
      <span className="font-mono text-[10px] tracking-widest text-accent">LVL</span>
      <div className="relative w-[3px] flex-1 overflow-hidden rounded-full bg-grid">
        <div ref={fill} className="absolute inset-0 origin-top bg-accent shadow-[0_0_12px_var(--accent)]" style={{ transform: 'scaleY(0)' }} />
      </div>
      <span ref={num} className="font-mono text-[11px] tabular-nums text-text">
        1
      </span>
    </div>
  );
}
