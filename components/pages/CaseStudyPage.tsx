import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { ButtonLink } from '@/components/ui/Button';
import { DEMOS, getDemo } from '@/content/demos';
import { mailtoUrl, SITE } from '@/content/site';
import { getDict, routes, type Lang } from '@/lib/i18n';
import { demoJsonLd, jsonLdScript } from '@/lib/seo';

export function CaseStudyPage({ lang, slug }: { lang: Lang; slug: string }) {
  const d = getDemo(slug);
  if (!d) notFound();
  const t = getDict(lang);
  const c = t.caseStudy;
  const idx = DEMOS.findIndex((x) => x.slug === d.slug);
  const next = DEMOS[(idx + 1) % DEMOS.length];
  const pageUrl = `${SITE.url}${routes.work(lang, d.slug)}`;

  return (
    <Shell lang={lang} page={{ kind: 'work', slug: d.slug }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          demoJsonLd({ name: d.name, description: d.metaDescription[lang], url: d.url, pageUrl, image: d.poster }),
        )}
      />
      <article className="pb-24 pt-28 md:pt-36">
        <div className="container-page max-w-4xl">
          <Link href={routes.section(lang, 'work')} className="font-mono text-sm text-muted hover:text-text">
            ← {c.back}
          </Link>
          <p className="eyebrow mt-8">{d.forWho[lang]}</p>
          <h1 className="mt-4 text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-balance">
            {d.name}
            <span className="mt-3 block text-[0.6em] font-medium leading-snug text-muted">{d.headline[lang]}</span>
          </h1>
          <p className="mt-5 inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent">
            {c.demoLabel}
          </p>
          <div className="mt-10 overflow-hidden rounded-2xl border border-grid bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={d.poster}
              srcSet={`${d.poster800} 800w, ${d.poster} 1600w`}
              sizes="(min-width: 896px) 896px, 100vw"
              alt={`${d.name}, ${t.work.demoBadge.toLowerCase()}`}
              width={1600}
              height={1000}
              fetchPriority="high"
              className="h-auto w-full"
              style={{ viewTransitionName: `poster-${d.slug}` }}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={d.url} target="_blank" rel="noopener">{c.openDemo} ↗</ButtonLink>
          </div>

          <div className="mt-16 grid gap-12">
            <section aria-labelledby="cs-situation">
              <h2 id="cs-situation" className="text-2xl font-semibold">{c.situation}</h2>
              <p className="mt-1 font-mono text-xs text-muted">{c.situationNote}</p>
              <p className="mt-4 text-lg leading-relaxed text-muted">{d.situation[lang]}</p>
            </section>
            <section aria-labelledby="cs-what">
              <h2 id="cs-what" className="text-2xl font-semibold">{c.what}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{d.what[lang]}</p>
            </section>
            <section aria-labelledby="cs-changes">
              <h2 id="cs-changes" className="text-2xl font-semibold">{c.changes}</h2>
              <ul className="mt-5 grid gap-3">
                {d.changes[lang].map((x) => (
                  <li key={x} className="flex gap-3 rounded-xl border border-grid bg-surface/70 p-4">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-sm bg-accent" />
                    <span className="leading-relaxed">{x}</span>
                  </li>
                ))}
              </ul>
              {d.also && <p className="mt-5 leading-relaxed text-muted">{d.also[lang]}</p>}
              {d.note && <p className="mt-3 text-sm leading-relaxed text-muted">{d.note[lang]}</p>}
            </section>
            <section aria-labelledby="cs-try">
              <h2 id="cs-try" className="text-2xl font-semibold">{c.tryIt}</h2>
              <ol className="mt-5 list-decimal space-y-2 pl-6 text-lg leading-relaxed text-muted marker:font-mono marker:text-accent">
                {d.tryIt[lang].map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
              <p className="mt-4">
                <a href={d.url} target="_blank" rel="noopener" className="font-mono text-sm text-accent underline-offset-4 hover:underline">
                  {d.url.replace(/^https:\/\//, '').replace(/\/$/, '')} ↗
                </a>
              </p>
            </section>
            <section aria-labelledby="cs-built">
              <h2 id="cs-built" className="text-2xl font-semibold">{c.builtWith}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {d.builtWith.map((x) => (
                  <li key={x} className="rounded-md border border-grid px-2.5 py-1 font-mono text-xs text-muted">{x}</li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-20 grid gap-6 rounded-3xl border border-grid bg-surface/80 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              <h2 className="text-2xl font-semibold">{c.cta}</h2>
              <p className="mt-2 text-muted">{c.ctaBody}</p>
            </div>
            <ButtonLink href={mailtoUrl(`${d.name}: ${t.hero.mailSubject}`)}>{t.hero.ctaPrimary}</ButtonLink>
          </div>

          <nav aria-label={c.next} className="mt-10 flex justify-end">
            <Link href={routes.work(lang, next.slug)} className="group text-right">
              <span className="block font-mono text-xs text-muted">{c.next}</span>
              <span className="text-lg font-semibold group-hover:text-accent">{next.name} →</span>
            </Link>
          </nav>
        </div>
      </article>
    </Shell>
  );
}
