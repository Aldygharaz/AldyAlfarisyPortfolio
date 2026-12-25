'use client';
'use no memo';

/** Papan di tiap ruangan (tombol masuk), tombol pindah saat sudah di dalam, dan kartunya. Komponen klien supaya markup-nya tidak dikirim dua kali; semua gerak ada di shop-scene.ts. */
export function ShopRooms({ tabs, cards, cta, enter, first }: { tabs: string[]; cards: string[][]; cta: string; enter: string; first: string }) {
  // ruangan kasir (tengah) adalah demo andalan, jadi papannya mengajak mulai dari sana
  return (
    <>
      <div className="shop-tabs" role="group" aria-labelledby="levelup-title">
        {tabs.map((x, i) => (
          <button key={x} data-room={i - 1} aria-pressed={!i}>{x}</button>
        ))}
      </div>
      <div className="shop-doors">
        {tabs.slice(1).map((x, i) => (
          <button key={x} data-door={i}><span>{x}</span> <b>{i === 1 ? first : enter}</b></button>
        ))}
      </div>
      <ul>
        {cards.map(([href, title, who], i) => (
          <li key={href} data-card>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/story/room-${i + 1}.webp`} alt="" width={960} height={720} loading="lazy" />
            <h3>{title}</h3>
            <p>{who}</p>
            <a className="btn" href={href}>{cta}</a>
          </li>
        ))}
      </ul>
    </>
  );
}
