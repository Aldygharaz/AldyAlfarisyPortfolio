import Link from 'next/link';
import { Moment } from '@/components/ui/Moment';
import { SheetTabs } from '@/components/ui/SheetTabs';
import { DEMOS, getDemo, type DemoSlug } from '@/content/demos';
import { PROTOTYPES, protoHref, protoPoster } from '@/content/prototypes';
import { getDict, routes, type Lang } from '@/lib/i18n';

// Urutan dari yang paling cepat dimengerti orang yang belum pernah melihat situs ini.
const MAIN: DemoSlug[] = ['sanctuary', 'hrms', 'pos-evo'];

if (MAIN.length !== DEMOS.length) throw new Error('Ada demo yang tidak tampil di beranda');

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  const main = MAIN.map((slug) => getDemo(slug)!);
  return (
    <section id="work" aria-labelledby="work-title" className="tour on-sky" data-tour>
      <div className="wrap tour-head">
        <h2 id="work-title" className="title">{t.title}</h2>
        <p className="mt-3 text-lg md:text-xl">{t.note}</p>
      </div>

      <ol>
        {main.map((d) => (
          <li key={d.slug} id={`demo-${d.slug}`} className="demo wrap" data-stop={d.slug}>
            <article className="demo-card">
              <div className="demo-top">
                <h3 className="demo-title">{d.moment!.title[lang]}</h3>
                <p className="mt-3 text-lg md:mt-5 md:text-xl">{t.forWho} {d.forWho[lang].toLowerCase()}</p>
              </div>
              <Moment d={d} lang={lang} />
              <div className="demo-end">
                <p className="max-w-[34ch] text-lg leading-snug md:text-[1.35rem]">{d.moment!.does[lang]}</p>
                <Link prefetch={false} href={`${routes.work(lang, d.slug)}#try`} aria-label={`${t.tryDemo}: ${d.name}`} className="btn mt-6">{t.tryDemo}</Link>
                <p className="mt-4">{t.demo}: {d.name}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <div id="demo-more" className="more">
        <div className="wrap">
          <h3 className="title">{t.moreTitle}</h3>
          <p className="mt-3 max-w-[60ch] text-lg">{t.moreNote}</p>
          <ul className="proto-list">
            {PROTOTYPES.map((p) => (
              <li key={p.slug} className="proto">
                <a href={protoHref(p.slug)} className="proto-pic" tabIndex={-1} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={protoPoster(p.slug)} srcSet={`${protoPoster(p.slug, true)} 480w, ${protoPoster(p.slug)} 960w`} sizes="(min-width: 900px) 45vw, 92vw" width={960} height={600} loading="lazy" decoding="async" alt="" />
                </a>
                <div className="proto-text">
                  <p className="text-xl font-bold leading-snug md:text-2xl">{p.problem[lang]}</p>
                  <p className="mt-2">{t.forWho} {p.forWho[lang].toLowerCase()}</p>
                  <p className="mt-3">{t.prototype}: {p.name}</p>
                  <a href={protoHref(p.slug)} aria-label={`${t.openPrototype}: ${p.name}`} className="more-link link">{t.openPrototype}</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SheetTabs label={t.tabs} pick={t.pick} tabs={[...main.map((d) => ({ id: `demo-${d.slug}`, name: d.moment!.tab[lang] })), { id: 'demo-more', name: t.more }]} />
    </section>
  );
}
