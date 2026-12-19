import type { Demo } from '@/content/demos';
import shots from '@/content/shots.json';
import { fill, getDict, type Lang } from '@/lib/i18n';

type Mark = { css: number; mark: number[] };
// Tanda offline ada di balik tirai gelap dialog struk, jadi sorotannya ikut menerangkan.
const LIFT: Partial<Record<Demo['slug'], string>> = { 'pos-evo': 'brightness(2.5)' };
const pct = (v: number) => `${Math.round(v * 10000) / 100}%`;

/**
 * Momen penting satu demo: layar aslinya, satu kotak sorotan, satu kalimat.
 * Gambar dan letak sorotan dibuat scripts/demo-shots.cjs. Di beranda, dinding sel mendarat tepat di [data-screen].
 */
export function Moment({ d, lang, eager }: { d: Demo; lang: Lang; eager?: boolean }) {
  const t = getDict(lang).work;
  const set = shots[d.slug as keyof typeof shots] as Record<string, Mark>;
  const shot = set[lang] ? lang : 'en';
  const src = (size: '' | '-m') => `/demos/${d.slug}/moment-${shot}${size}.webp`;
  const box = (size: '' | '-m') => {
    const [x, y, w, h] = set[`${shot}${size}`].mark;
    // sedikit lebih lega dari elemennya, tapi tidak keluar dari gambar
    const l = Math.max(0.004, x - 0.008);
    const top = Math.max(0.006, y - 0.013);
    return { left: pct(l), top: pct(top), width: pct(Math.min(0.996, x + w + 0.008) - l), height: pct(Math.min(0.994, y + h + 0.013) - top), ...(LIFT[d.slug] && { backdropFilter: LIFT[d.slug] }) };
  };
  const note = d.speaks === lang ? t.real : d.speaks === 'en' ? t.foreign : t.translated;
  return (
    <figure className="moment">
      <div className="moment-pic" data-screen data-large={src('')} data-small={src('-m')}>
        <picture>
          <source media="(max-width: 899px)" srcSet={src('-m')} width={900} height={563} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src('')}
            alt={`${fill(t.screen, { name: d.name })}. ${d.moment!.callout[lang]}`}
            width={1600}
            height={1000}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding="async"
          />
        </picture>
        <span aria-hidden="true" className="mark max-[899px]:hidden" style={box('')} />
        <span aria-hidden="true" className="mark min-[900px]:hidden" style={box('-m')} />
      </div>
      <figcaption>
        <p className="callout">{d.moment!.callout[lang]}</p>
        <p className="moment-note">{note}</p>
      </figcaption>
    </figure>
  );
}
