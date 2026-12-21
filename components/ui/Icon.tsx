'use client';

import { useSyncExternalStore } from 'react';
import type { IconName } from '@/content/icons';
import { afterTitle } from '@/lib/after-title';

// Satu penanda untuk semua ikon: gambarnya baru diminta setelah judul (elemen LCP) tercatat. Tempatnya sudah ada sejak awal.
let ready = false;
const waiting = new Set<() => void>();
let started = false;
function subscribe(fn: () => void) {
  waiting.add(fn);
  if (!started) {
    started = true;
    afterTitle(() => {
      ready = true;
      waiting.forEach((f) => f());
    });
  }
  return () => {
    waiting.delete(fn);
  };
}

/**
 * Ikon hias: artinya selalu ada di teks sebelahnya atau di aria-label tautannya.
 * alone = tautannya hanya berisi ikon, jadi gambarnya harus tetap ada tanpa JavaScript.
 */
export function Icon({ name, alone }: { name: IconName; alone?: boolean }) {
  const show = useSyncExternalStore(subscribe, () => ready, () => false);
  const cls = name.startsWith('flag-') ? 'ico flag' : 'ico';
  const use = <use href={`/icons.svg#${name}`} />;
  if (!show && alone) return <noscript><svg className={cls} aria-hidden="true">{use}</svg></noscript>;
  return <svg className={cls} aria-hidden="true">{show && use}</svg>;
}
