'use client';
import { afterTitle } from '@/lib/after-title';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { WORK_ICON } from '@/content/icons';

/** slug, nama, 1 kalau working demo. Alamat dan gambarnya disusun di sini supaya datanya tidak menambah HTML beranda. */
export type Tile = [slug: string, name: string, demo?: 1];

// Gambar dinding baru dimuat setelah halaman selesai, supaya tidak berebut jaringan dengan font judul (elemen LCP).
// Tanpa JavaScript gambarnya tetap ada lewat <noscript>.
export function ShowWall({ tiles, work, demo, prototype }: { tiles: Tile[]; work: string; demo: string; prototype: string }) {
  const [late, setLate] = useState(false);
  useEffect(() => afterTitle(() => setLate(true)), []);
  return (
    <ul className="show-wall">
      {tiles.map(([slug, name, isDemo]) => {
        const dir = isDemo ? `/demos/${slug}/` : `/prototypes/${slug}/`;
        const small = `${dir}poster-480.webp`;
        return (
          <li key={slug}>
            <a href={isDemo ? work + slug : dir}>
              <span className="show-pic">
                {late ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img loading="lazy" decoding="async" sizes="(min-width: 900px) 34vw, 50vw" srcSet={`${small} 480w, ${dir}${isDemo ? 'poster-800.webp 800w' : 'poster.webp 960w'}`} src={small} width={960} height={600} alt="" />
                ) : (
                  <noscript>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={small} alt="" />
                  </noscript>
                )}
              </span>
              <b><Icon name={WORK_ICON[slug]} />{name}</b>
              <i><Icon name={isDemo ? 'play' : 'pencil-ruler'} />{isDemo ? demo : prototype}</i>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
