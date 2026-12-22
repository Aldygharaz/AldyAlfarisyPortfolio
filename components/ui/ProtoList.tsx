'use client';
import { WorkTag } from './WorkTag';

type Item = [slug: string, name: string, problem: string, forWho: string];

/**
 * Galeri design prototype: layar desktop, layar HP di pojoknya, lalu masalahnya.
 * Komponen klien hanya supaya markup-nya tidak dikirim dua kali di data React: ukuran HTML beranda menentukan LCP di HP.
 */
export function ProtoList({ items, forWho, kind, open }: { items: Item[]; forWho: string; kind: string; open: string }) {
  'use no memo'; // isinya tidak pernah berubah, jadi kode memo hanya memperbesar berkas halaman
  return (
    <ul className="proto-list">
      {items.map(([slug, name, problem, who]) => {
        const dir = `/prototypes/${slug}/`;
        return (
          <li key={slug} className="proto">
            <a href={dir} className="proto-pic" tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" sizes="(min-width: 900px) 45vw, 92vw" srcSet={`${dir}poster-480.webp 480w, ${dir}poster.webp 960w`} src={`${dir}poster.webp`} width={960} height={600} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" src={`${dir}phone.webp`} width={320} height={693} alt="" className="proto-phone" />
            </a>
            <div className="proto-text">
              <p className="text-xl font-bold leading-snug md:text-2xl">{problem}</p>
              <p className="mt-2">{forWho} {who}</p>
              <WorkTag slug={slug} name={name} kind={kind} />
              <a href={dir} aria-label={`${open}: ${name}`} className="more-link link">{open}</a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
