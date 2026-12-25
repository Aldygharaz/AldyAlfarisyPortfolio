'use client';
'use no memo';
import { afterTitle } from '@/lib/after-title';
import { useEffect, useState } from 'react';

/** Gambar diam toko di hero (public/story/shop.webp, dipotret dari 3D). Diminta setelah judul tercatat, dan diganti kanvas begitu 3D siap. */
export function HeroShop() {
  const [on, show] = useState(false);
  useEffect(() => afterTitle(() => show(true)), []);
  // eslint-disable-next-line @next/next/no-img-element
  return on ? <img src="/story/shop.webp" alt="" width={1050} height={800} /> : null;
}
