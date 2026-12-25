import Link from 'next/link';
import { Moment } from '@/components/ui/Moment';
import { PosStory } from './PosStory';
import { ProtoList } from '@/components/ui/ProtoList';
import { SheetTabs } from '@/components/ui/SheetTabs';
import { WorkTag } from '@/components/ui/WorkTag';
import { DEMOS, getDemo, type DemoSlug } from '@/content/demos';
import { PROTOTYPES } from '@/content/prototypes';
import { getDict, routes, type Lang } from '@/lib/i18n';

// POS EVO tampil lebih dulu dan paling besar (PosStory), pilihan Bos 25 Des 2026.
const MAIN: DemoSlug[] = ['sanctuary', 'hrms'];

if (MAIN.length !== DEMOS.length - 1) throw new Error('Ada demo yang tidak tampil di beranda');

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  const pos = getDemo('pos-evo')!;
  const main = MAIN.map((slug) => getDemo(slug)!);
  return (
    <section id="work" aria-labelledby="work-title" className="tour on-sky" data-tour>
      <div className="tour-first" data-stop="start">
        <div className="wrap tour-head">
          <h2 id="work-title" className="title">{t.title}</h2>
          <p className="mt-3 text-lg md:text-xl">{t.note}</p>
        </div>
        <PosStory lang={lang} />
      </div>

      <ol>
        {main.map((d) => (
          <li key={d.slug} id={`demo-${d.slug}`} className="demo wrap" data-stop={d.slug}>
            <article className="demo-card">
              <div className="demo-top">
                <h3 className="demo-title">{d.moment!.title[lang]}</h3>
                <p>{t.forWho} {d.forWho[lang].toLowerCase()}</p>
              </div>
              <Moment d={d} lang={lang} />
              <div className="demo-end">
                <dl>
                  <dt>{t.sheet}</dt>
                  <dd>{d.moment!.sheet![lang]}</dd>
                  <dt>{t.app}</dt>
                  <dd>{d.moment!.app![lang]}</dd>
                </dl>
                <Link prefetch={false} href={`${routes.work(lang, d.slug)}#try`} aria-label={`${t.tryDemo}: ${d.name}`} className="btn mt-6">{t.tryDemo}</Link>
                <WorkTag slug={d.slug} name={d.name} kind={t.demo} demo />
              </div>
            </article>
          </li>
        ))}
      </ol>

      <div id="demo-more" className="more">
        <div className="wrap">
          <h3 className="title">{t.moreTitle}</h3>
          <p className="mt-3 max-w-[60ch] text-lg">{t.moreNote}</p>
          <ProtoList
            items={PROTOTYPES.map((p) => [p.slug, p.name, p.problem[lang], p.forWho[lang].toLowerCase()])}
            forWho={t.forWho}
            open={t.openPrototype}
          />
        </div>
      </div>
      <SheetTabs label={t.tabs} pick={t.pick} tabs={[pos, ...main].map((d) => ({ id: `demo-${d.slug}`, name: d.moment!.tab[lang] })).concat({ id: 'demo-more', name: t.more })} />
    </section>
  );
}
