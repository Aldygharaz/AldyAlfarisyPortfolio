import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';
import { Icon } from '@/components/ui/Icon';
import { Moment } from '@/components/ui/Moment';
import { DEMOS, getDemo } from '@/content/demos';
import { SITE, whatsappUrl } from '@/content/site';
import { fill, getDict, routes, type Lang } from '@/lib/i18n';
import { demoJsonLd, jsonLdScript } from '@/lib/seo';

function Row({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t-2 border-ink py-10 md:grid md:grid-cols-12 md:gap-8 md:py-14">
      <h2 id={id} className="text-2xl md:col-span-4 md:text-[1.75rem]">{title}</h2>
      <div className="mt-4 max-w-[62ch] text-lg md:col-span-8 md:mt-0 md:text-xl md:leading-normal">{children}</div>
    </section>
  );
}

export function CaseStudyPage({ lang, slug }: { lang: Lang; slug: string }) {
  const d = getDemo(slug);
  if (!d) notFound();
  const t = getDict(lang);
  const c = t.caseStudy;
  const next = DEMOS[(DEMOS.findIndex((x) => x.slug === d.slug) + 1) % DEMOS.length];

  return (
    <Shell lang={lang} page={{ kind: 'work', slug: d.slug }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          demoJsonLd({ name: d.name, description: d.metaDescription[lang], url: d.url, pageUrl: `${SITE.url}${routes.work(lang, d.slug)}`, image: d.poster }),
        )}
      />
      <article>
        {/* Bidang biru berhenti di tengah tangkapan layar: demonya melangkah keluar dari kepala halaman. */}
        <header className="on-sky pb-[24vw] pt-[calc(var(--header-h)+1.25rem)] md:pb-[22rem] md:pt-[calc(var(--header-h)+2.5rem)]">
          <div className="wrap">
            <Link prefetch={false} href={routes.section(lang, 'work')} className="link inline-flex min-h-11 items-center font-semibold">{c.back}</Link>
            <h1 className="w-wide mt-4 max-w-[20ch] text-[clamp(2.2rem,5.6vw,5.25rem)] leading-none">{d.moment?.title[lang] ?? d.headline[lang]}</h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-snug md:mt-7 md:text-[1.35rem]">{d.name}. {c.demoLabel} {t.work.forWho} {d.forWho[lang].toLowerCase()}.</p>
            {!d.down && <a className="btn mt-7" href="#try">{c.tryIt}</a>}
          </div>
        </header>
        <div className="wrap -mt-[18vw] md:-mt-[19rem]">
          {d.moment ? (
            <Moment d={d} lang={lang} eager />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={d.poster800}
              srcSet={`${d.poster800} 800w, ${d.poster} 1600w`}
              sizes="(min-width: 1344px) 1232px, 94vw"
              alt={fill(t.work.screen, { name: d.name })}
              width={1600}
              height={1000}
              fetchPriority="high"
              className="h-auto w-full border border-line"
            />
          )}
        </div>

        <div className="wrap pb-16 pt-14 md:pb-28 md:pt-24">
          <Row id="cs-situation" title={c.situation}>
            <p>{d.situation[lang]}</p>
            <p className="mt-3 text-base text-ink-2">{c.situationNote}</p>
          </Row>
          <Row id="cs-what" title={c.what}><p>{d.what[lang]}</p></Row>
          <Row id="cs-changes" title={c.changes}>
            <ul className="-mt-3">
              {d.changes[lang].map((x) => (
                <li key={x} className="border-b border-line py-3 font-bold leading-snug last:border-b-0">{x}</li>
              ))}
            </ul>
            {d.also && <p className="mt-5">{d.also[lang]}</p>}
            {d.note && <p className="mt-3 text-base text-ink-2">{d.note[lang]}</p>}
          </Row>
        </div>

        <section id="try" aria-labelledby="cs-try" className="bg-head">
          <div className="wrap grid grid-cols-1 gap-x-8 md:grid-cols-12">
            <div className="pb-4 pt-14 md:col-span-7 md:py-24">
              <h2 id="cs-try" className="title">{d.down ? c.downTitle : c.tryIt}</h2>
              {d.down ? (
                <p className="mt-6 max-w-[46ch] text-lg md:text-xl">{c.down}</p>
              ) : (
                <>
                  <p className="mt-4 max-w-[46ch] text-lg md:text-xl">{d.speaks === 'id' ? c.speaksId : c.speaksEn}</p>
                  <ol className="mt-8 max-w-[46ch] border-2 border-ink bg-paper text-lg md:text-xl">
                    {d.tryIt[lang].map((x, i) => (
                      <li key={x} className="grid grid-cols-[2.75rem_1fr] border-b-2 border-ink last:border-b-0">
                        <span aria-hidden="true" className="flex items-center justify-center bg-ink font-bold text-white">{i + 1}</span>
                        <span className="px-4 py-4 leading-snug">{x}</span>
                      </li>
                    ))}
                  </ol>
                  <a className="btn mt-8" href={d.url} target="_blank" rel="noopener">
                    {c.openDemo}
                  </a>
                </>
              )}
              <p className="mt-8 text-ink-2">{c.builtWith}: {d.builtWith.join(', ')}.</p>
            </div>
            <div className="h-[24rem] overflow-hidden pt-8 md:relative md:col-span-5 md:h-auto md:pt-0">
              <div className="mx-auto max-w-[19rem] border-[8px] border-b-0 border-ink md:absolute md:inset-x-0 md:top-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.phone} alt={fill(t.work.phone, { name: d.name })} width={780} height={1688} loading="lazy" decoding="async" className="h-auto w-full" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="cs-cta" className="on-sky py-16 md:py-28">
          <div className="wrap">
            <h2 id="cs-cta" className="title max-w-[18ch]">{c.cta}</h2>
            <p className="mt-4 text-xl">{c.ctaBody}</p>
            <a className="btn mt-8" href={whatsappUrl(`${t.hero.whatsappText} (${d.name})`)} target="_blank" rel="noopener"><Icon name="whatsapp" />{t.hero.ctaPrimary}</a>
          </div>
        </section>
        <nav aria-label={c.next} className="bg-paper">
          <Link prefetch={false} href={routes.work(lang, next.slug)} className="group block hover:bg-head active:bg-line">
            <span className="wrap flex flex-col gap-1 py-10 md:flex-row md:items-baseline md:gap-6 md:py-14">
              <span className="text-lg text-ink-2">{c.next}</span>
              <span className="link text-[clamp(1.6rem,3.6vw,3rem)] font-extrabold leading-tight">{next.name}</span>
            </span>
          </Link>
        </nav>
      </article>
    </Shell>
  );
}
