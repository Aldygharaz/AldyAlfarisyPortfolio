import Link from 'next/link';
import { Moment } from '@/components/ui/Moment';
import { SheetTabs } from '@/components/ui/SheetTabs';
import { DEMOS, getDemo, type DemoSlug } from '@/content/demos';
import { getDict, routes, type Lang } from '@/lib/i18n';

// Urutan dari yang paling cepat dimengerti orang yang belum pernah melihat situs ini.
const MAIN: DemoSlug[] = ['sanctuary', 'hrms', 'pos-evo'];
const REST: DemoSlug[] = ['accounting', 'crm', 'kavana', 'lms'];

if (MAIN.length + REST.length !== DEMOS.length) throw new Error('Ada demo yang tidak tampil di beranda');

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  const main = MAIN.map((slug) => getDemo(slug)!);
  return (
    <section id="work" aria-labelledby="work-title" className="tour on-blue" data-tour>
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
          <ul className="more-list">
            {REST.map((slug) => getDemo(slug)!).map((d) => (
              <li key={d.slug} className="more-row">
                <p className="text-xl font-bold leading-snug md:text-2xl">{d.problem[lang]}</p>
                <p>
                  {t.forWho} {d.forWho[lang].toLowerCase()}
                  <span className="block">{t.demo}: {d.name}</span>
                </p>
                <Link prefetch={false} href={`${routes.work(lang, d.slug)}${d.down ? '' : '#try'}`} aria-label={`${d.down ? t.look : t.tryDemo}: ${d.name}`} className="more-link link">
                  {d.down ? t.look : t.tryDemo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SheetTabs label={t.tabs} pick={t.pick} tabs={[...main.map((d) => ({ id: `demo-${d.slug}`, name: d.moment!.tab[lang] })), { id: 'demo-more', name: t.more }]} />
    </section>
  );
}
