import Link from 'next/link';
import { DEMOS } from '@/content/demos';
import { getDict, routes, type Lang } from '@/lib/i18n';

export function Work({ lang }: { lang: Lang }) {
  const t = getDict(lang).work;
  return (
    <section id="work" data-act="5" aria-labelledby="work-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="container-page">
        <p className="eyebrow">{t.label}</p>
        <h2 id="work-title" className="mt-4 max-w-2xl text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-tight tracking-[-0.02em]">
          {t.title}
        </h2>
        <p className="mt-3 text-muted">{t.note}</p>

        <ul className="demo-grid mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEMOS.map((d) => (
            <li key={d.slug}>
              <article
                data-building={d.building3d}
                data-demo={d.slug}
                className="demo-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-grid bg-surface/80 backdrop-blur transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:bg-surface-2 focus-within:border-accent/60"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.poster800}
                    srcSet={`${d.poster800} 800w, ${d.poster} 1600w`}
                    sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw"
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    style={{ viewTransitionName: `poster-${d.slug}` }}
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-bg/85 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-accent">
                    {t.demoBadge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="text-lg font-semibold">
                    <Link href={routes.work(lang, d.slug)} className="after:absolute after:inset-0 after:content-['']">
                      {d.name}
                    </Link>
                  </h3>
                  <p className="text-[0.95rem] leading-relaxed text-muted">{d.problem[lang]}</p>
                  <p className="mt-auto pt-2 font-mono text-xs text-muted">
                    {t.forWho}: <span className="text-text">{d.forWho[lang]}</span>
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grid pt-4 text-sm">
                    <span className="text-accent">{t.open} →</span>
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noopener"
                      className="relative z-10 rounded-md px-1 text-muted underline-offset-4 hover:text-text hover:underline"
                      aria-label={`${t.tryDemo}: ${d.name}`}
                    >
                      {t.tryDemo} ↗
                    </a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
