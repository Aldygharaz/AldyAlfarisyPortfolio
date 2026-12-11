import { getDict, type Lang } from '@/lib/i18n';

export function HowIWork({ lang }: { lang: Lang }) {
  const t = getDict(lang).how;
  return (
    <section id="how" data-act="6" aria-labelledby="how-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="container-page">
        <p className="eyebrow">{t.label}</p>
        <h2 id="how-title" className="mt-4 text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-tight tracking-[-0.02em]">
          {t.title}
        </h2>
        <ol className="mt-12 grid gap-4 md:grid-cols-4">
          {t.steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-grid bg-surface/80 p-6 backdrop-blur">
              <div className="flex items-center justify-between font-mono text-xs text-muted">
                <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>LVL {[1, 250, 500, 1000][i]}</span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-grid" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(i + 1) * 25}%` }} />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
