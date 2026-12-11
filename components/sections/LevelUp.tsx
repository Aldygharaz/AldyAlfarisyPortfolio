import { getDict, type Lang } from '@/lib/i18n';

export function LevelUp({ lang }: { lang: Lang }) {
  const t = getDict(lang).levelUp;
  return (
    <section id="levelup" data-act="3" aria-labelledby="levelup-title" className="relative py-24 md:py-40">
      <div className="container-page">
        <h2 id="levelup-title" className="eyebrow">{t.label}</h2>
        <ol className="mt-10 space-y-[22vh] md:space-y-[38vh]" data-levelup-lines>
          {t.lines.map((line, i) => (
            <li key={i} className="max-w-3xl">
              <span className="font-mono text-sm text-accent">0{i + 1}</span>
              <p className="mt-3 text-[clamp(1.6rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.02em] text-balance">
                {line}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
