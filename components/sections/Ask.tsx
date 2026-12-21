'use client';

import type { ASK } from '@/content/ask';

/** Jawaban soal uang, waktu, dan perawatan, tepat sebelum kontak. Semua terbuka: tidak ada yang harus diklik untuk membacanya. */
export function Ask({ t }: { t: (typeof ASK)['en'] }) {
  'use no memo'; // isinya tidak pernah berubah, jadi kode memo hanya memperbesar berkas halaman
  return (
    <section id="ask" aria-labelledby="ask-title" data-stop="ask" className="ask">
      <div className="wrap" data-text>
        <h2 id="ask-title" className="title">{t.title}</h2>
        <dl>
          {t.items.map(([q, a]) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
