'use client';
import { useEffect, useState } from 'react';

// Gambar di dalam folder baru dimuat setelah halaman selesai, supaya tidak berebut jaringan dengan font judul (elemen LCP).
export function FolderShot({ href, width, height }: { href: string; width: number; height: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const go = () => setSrc(href);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, [href]);
  return src ? <image href={src} width={width} height={height} /> : null;
}
