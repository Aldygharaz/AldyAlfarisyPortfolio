'use client';
import { afterTitle } from '@/lib/after-title';
import { useEffect, useState } from 'react';

/** alamat, nama, label, gambar kecil (480), gambar besar, lebar gambar besar */
export type Tile = [href: string, name: string, kind: string, small: string, large: string, width: number];

// Gambar dinding baru dimuat setelah halaman selesai, supaya tidak berebut jaringan dengan font judul (elemen LCP).
// Tanpa JavaScript gambarnya tetap ada lewat <noscript>.
export function ShowWall({ tiles }: { tiles: Tile[] }) {
  const [late, setLate] = useState(false);
  useEffect(() => afterTitle(() => setLate(true)), []);
  return (
    <ul className="show-wall">
      {tiles.map(([href, name, kind, small, large, width]) => (
        <li key={href}>
          <a href={href}>
            <span className="show-pic">
              {late ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img loading="lazy" decoding="async" sizes="(min-width: 900px) 34vw, 50vw" srcSet={`${small} 480w, ${large} ${width}w`} src={small} width={960} height={600} alt="" />
              ) : (
                <noscript>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={small} alt="" />
                </noscript>
              )}
            </span>
            <b>{name}</b>
            <i>{kind}</i>
          </a>
        </li>
      ))}
    </ul>
  );
}
