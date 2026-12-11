import { SITE } from '@/content/site';
import { fill, getDict, type Lang } from '@/lib/i18n';

export function Proof({ lang }: { lang: Lang }) {
  const t = getDict(lang).proof;
  const items = [...t.items];
  if (SITE.automatedChecks !== null) items.splice(1, 0, fill(t.checks, { n: SITE.automatedChecks }));
  return (
    <section id="proof" data-act="6" aria-labelledby="proof-title" className="relative py-24 md:py-28">
      <div className="container-page">
        <p className="eyebrow">{t.label}</p>
        <h2 id="proof-title" className="mt-4 text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-[-0.02em]">
          {t.title}
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 rounded-2xl border border-grid bg-surface/80 p-5 backdrop-blur">
              <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-sm bg-accent" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
