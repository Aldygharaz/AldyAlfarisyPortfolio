'use client';

import { useEffect, useRef, useState } from 'react';

export function MobileMenu({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div ref={box} className="md:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="h-14 px-3 font-semibold hover:bg-head aria-expanded:bg-ink aria-expanded:text-white"
      >
        {label}
      </button>
      <ul id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-14 border-t border-line bg-paper pb-2 border-b">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-line px-[clamp(1.125rem,4vw,3.5rem)] py-4 text-xl font-bold hover:bg-head"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
