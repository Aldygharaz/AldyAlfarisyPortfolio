'use client';
'use no memo';
import { useState } from 'react';

const STILL = [1, 3, 4];

/** Ruangan kasir dengan satu sakelar internet. 0 = menyala, 1 = mati, 2 = menyala lagi. Geraknya di pos-scene.ts; tanpa 3D gambarnya berganti. */
export function NetSwitch({ signs, says }: { signs: readonly (readonly string[])[]; says: readonly string[] }) {
  const [n, setN] = useState(0);
  const [state, act] = signs[n % 2];
  return (
    <div className="pos-room" data-net={n}>
      <div className="pos-stage" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/story/pos-${STILL[n]}.webp`} alt="" width={800} height={800} loading="lazy" />
        <canvas />
      </div>
      <button
        className="net"
        onClick={(e) => {
          const to = n === 1 ? 2 : 1;
          setN(to);
          e.currentTarget.dispatchEvent(new CustomEvent('net', { bubbles: true, detail: to }));
        }}
      >
        <span>{state}</span> <b>{act}</b>
      </button>
      <p aria-live="polite">{says[n]}</p>
    </div>
  );
}
