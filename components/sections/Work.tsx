import Link from 'next/link';
import { DEMOS, type Demo } from '@/content/demos';
import { fill, getDict, routes, type Lang } from '@/lib/i18n';

type Look = 'lead' | 'screen' | 'phone';

// Urutan dan bentuk mengikuti isi: demo utama paling besar, lalu selang-seling layar lebar dan HP
// supaya terlihat bahwa sistemnya dipakai di dua-duanya.
const PLAN: [Demo['slug'], Look][] = [
  ['pos-evo', 'lead'],
  ['accounting', 'screen'],
  ['hrms', 'phone'],
  ['sanctuary', 'phone'],
  ['crm', 'screen'],
  ['lms', 'screen'],
  ['kavana', 'phone'],
];
const SPAN: Record<Look, string> = { lead: 'md:col-span-12', screen: 'md:col-span-7 lg:col-span-8', phone: 'md:col-span-5 lg:col-span-4' };

function Shot({ d, look, lang }: { d: Demo; look: Look; lang: Lang }) {
  const t = getDict(lang).work;
  if (look === 'phone') {
    return (
      <div className="shot phone-tile aspect-[4/5] md:aspect-auto md:h-[clamp(22rem,36vw,33rem)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.phone} alt={fill(t.phone, { name: d.name })} width={780} height={1688} loading="lazy" decoding="async" />
      </div>
    );
  }
  return (
    <div className={`shot aspect-[16/10] md:aspect-auto ${look === 'lead' ? 'md:h-[clamp(26rem,52vw,46rem)]' : 'md:h-[clamp(22rem,36vw,33rem)]'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={d.poster800}
        srcSet={`${d.poster800} 800w, ${d.poster} 1600w`}
        sizes={look === 'lead' ? '(min-width: 1344px) 1232px, 94vw' : '(min-width: 1344px) 810px, (min-width: 768px) 62vw, 94vw'}
        alt={fill(t.screen, { name: d.name })}
        width={1600}
        height={1000}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-left-top"
      />
    </div>
  );
}

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  return (
    <section id="work" aria-labelledby="work-title" className="bg-paper pb-20 pt-16 md:pb-36 md:pt-32">
      <div className="wrap">
        <h2 id="work-title" className="title max-w-[17ch]">{t.title}</h2>
        <p className="mt-5 text-lg text-ink-2 md:text-xl">{t.note}</p>

        <ul className="mt-10 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-12 md:gap-y-20">
          {PLAN.map(([slug, look]) => {
            const d = DEMOS.find((x) => x.slug === slug)!;
            const lead = look === 'lead';
            return (
              <li key={slug} className={SPAN[look]}>
                <article className="demo-card relative">
                  <div className="frame"><Shot d={d} look={look} lang={lang} /></div>
                  <div className={`mt-6 ${lead ? 'md:grid md:grid-cols-12 md:gap-8' : ''}`}>
                    <div className={lead ? 'md:col-span-7' : ''}>
                      <h3 className={lead ? 'text-[clamp(1.6rem,3.2vw,2.75rem)]' : 'text-[1.6rem]'}>
                        <Link prefetch={false} href={routes.work(lang, d.slug)} className="after:absolute after:inset-0 after:content-['']">
                          {d.name}
                        </Link>
                      </h3>
                      <p className={`mt-2 max-w-[40ch] ${lead ? 'text-xl md:text-2xl md:leading-snug' : 'text-lg leading-snug'}`}>{d.problem[lang]}</p>
                    </div>
                    <div className={lead ? 'md:col-span-5' : ''}>
                      <p className="mt-2 text-ink-2">{t.forWho}: {d.forWho[lang]}</p>
                      <p className="mt-1 flex flex-wrap gap-x-6">
                        <span className="link inline-flex min-h-11 items-center font-bold text-blue" aria-hidden="true">{t.open}</span>
                        <a
                          href={d.url}
                          target="_blank"
                          rel="noopener"
                          aria-label={`${t.tryDemo}: ${d.name}`}
                          className="link relative z-10 inline-flex min-h-11 items-center font-bold text-blue"
                        >
                          {t.tryDemo}
                        </a>
                      </p>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
