'use client';

import { useEffect, useRef, useState } from 'react';

/** Tab sheet di dasar layar, seperti di spreadsheet. Tanpa JavaScript tetap berupa daftar tautan ke tiap demo. */
export function SheetTabs({ label, pick, tabs }: { label: string; pick: string; tabs: { id: string; name: string }[] }) {
  const [active, setActive] = useState('');
  const bar = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let raf = 0;
    const items = tabs.map((t) => document.getElementById(t.id));
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.6;
      let now = '';
      for (const el of items) if (el && el.getBoundingClientRect().top < line) now = el.id;
      setActive(now);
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
  }, [tabs]);

  useEffect(() => {
    // hanya bilahnya yang digeser, halaman tidak ikut bergerak
    const el = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (el && bar.current) bar.current.scrollTo({ left: el.offsetLeft - bar.current.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label={label} data-tabs className="sheet-tabs">
      <span className="sheet-pick" aria-hidden="true">{pick}</span>
      <ul ref={bar}>
        {tabs.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} aria-current={active === t.id ? 'true' : undefined}>{t.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
