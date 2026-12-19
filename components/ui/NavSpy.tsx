'use client';

import { useEffect } from 'react';

/** Menandai menu bagian yang sedang dibaca: bagian yang menutupi garis 40% dari atas layar. */
export function NavSpy() {
  useEffect(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('header a[data-spy]')];
    const sections = links.map((a) => document.getElementById(a.dataset.spy!));
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let on = -1;
      sections.forEach((s, i) => {
        const r = s?.getBoundingClientRect();
        if (r && r.top <= line && r.bottom > line) on = i;
      });
      links.forEach((a, i) => (i === on ? a.setAttribute('data-on', '') : a.removeAttribute('data-on')));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return null;
}
