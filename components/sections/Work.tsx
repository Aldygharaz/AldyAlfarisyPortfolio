import Link from 'next/link';
import { SheetTabs } from '@/components/ui/SheetTabs';
import { DEMOS, type Demo } from '@/content/demos';
import { fill, getDict, routes, type Lang } from '@/lib/i18n';

type Shape = 'screen' | 'phone';

// Urutan tur. Selang-seling layar lebar dan HP supaya terlihat bahwa sistemnya dipakai di dua-duanya.
const TOUR: [Demo['slug'], Shape][] = [
  ['pos-evo', 'screen'],
  ['accounting', 'screen'],
  ['hrms', 'phone'],
  ['sanctuary', 'phone'],
  ['crm', 'screen'],
  ['lms', 'screen'],
  ['kavana', 'phone'],
];

/** Gambar diam untuk versi tanpa 3D. Dengan 3D, gambarnya dibentuk oleh dinding sel. */
function Shot({ d, shape, lang }: { d: Demo; shape: Shape; lang: Lang }) {
  const t = getDict(lang).work;
  return shape === 'phone' ? (
    <div className="demo-shot demo-shot-phone">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={d.phone} alt={fill(t.phone, { name: d.name })} width={780} height={1688} loading="lazy" decoding="async" />
    </div>
  ) : (
    <div className="demo-shot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={d.poster800}
        srcSet={`${d.poster800} 800w, ${d.poster} 1600w`}
        sizes="(min-width: 900px) 58vw, 94vw"
        alt={fill(t.screen, { name: d.name })}
        width={1600}
        height={1000}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  const demos = TOUR.map(([slug, shape]) => ({ d: DEMOS.find((x) => x.slug === slug)!, shape }));
  return (
    <section id="work" aria-labelledby="work-title" className="tour on-blue" data-tour>
      <div className="scene" data-stop="seven">
        <div className="band" data-text>
          <h2 id="work-title" className="title">{t.title}</h2>
          <p className="mt-5 max-w-[32ch] text-xl md:text-2xl">{t.note}</p>
        </div>
      </div>

      <ol>
        {demos.map(({ d, shape }) => (
          <li key={d.slug} id={`demo-${d.slug}`} className="scene" data-stop={d.slug}>
            <Shot d={d} shape={shape} lang={lang} />
            <article className="demo-card band" data-text>
              <h3 className="demo-name">{d.name}</h3>
              <p className="mt-4 max-w-[26ch] text-[1.35rem] font-semibold leading-snug min-[900px]:mt-6 min-[900px]:text-[clamp(1.4rem,2vw,2rem)]">{d.problem[lang]}</p>
              <p className="mt-3 text-on-blue">{t.forWho}: {d.forWho[lang]}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 min-[900px]:mt-8">
                <a href={d.url} target="_blank" rel="noopener" aria-label={`${t.tryDemo}: ${d.name}`} className="btn">{t.tryDemo}</a>
                <Link prefetch={false} href={routes.work(lang, d.slug)} aria-label={`${t.open}: ${d.name}`} className="link inline-flex min-h-11 items-center font-bold">
                  {t.open}
                </Link>
              </p>
            </article>
          </li>
        ))}
      </ol>
      <SheetTabs label={t.tabs} tabs={demos.map(({ d }) => ({ id: `demo-${d.slug}`, name: d.name.replace('Sokara ', '') }))} />
    </section>
  );
}
