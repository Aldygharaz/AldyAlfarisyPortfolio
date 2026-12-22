'use client';

import { afterTitle } from '@/lib/after-title';
import { useEffect, useRef, useState } from 'react';

const COLS = 8;
const ROWS = 10;

/**
 * Kisi sel di atas foto yang membuka satu per satu saat foto masuk layar, sekali saja.
 * Tanpa JavaScript atau dengan prefers-reduced-motion, kisinya tidak pernah menutupi foto.
 * Selnya baru dibuat di browser: 80 kotak kosong di HTML ikut menunda judul (lihat batas ukuran di CLAUDE.md).
 */
export function CellReveal() {
  const box = useRef<HTMLDivElement>(null);
  const [cells, setCells] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // dipasang hanya kalau foto belum terlihat, supaya yang sudah di layar tidak tiba-tiba tertutup
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.seen = '';
        seen.disconnect();
      },
      { threshold: 0.35 },
    );
    const cancel = afterTitle(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return;
      setCells(true);
      el.dataset.ready = '';
      seen.observe(el);
    });
    return () => {
      cancel();
      seen.disconnect();
    };
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="cell-reveal">
      {cells && Array.from({ length: COLS * ROWS }, (_, i) => (
        <span key={i} style={{ '--d': `${((i % COLS) + Math.floor(i / COLS)) * 42}ms` } as React.CSSProperties} />
      ))}
    </div>
  );
}
