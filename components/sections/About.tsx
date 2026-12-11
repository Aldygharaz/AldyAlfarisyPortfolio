import { Silhouette } from '@/components/ui/Silhouette';
import { getDict, type Lang } from '@/lib/i18n';

export function About({ lang }: { lang: Lang }) {
  const t = getDict(lang).about;
  return (
    <section id="about" data-act="6" aria-labelledby="about-title" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="container-page grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr]">
        {/* Placeholder siluet sampai foto profil Bos masuk (PLAN 12 #3). */}
        <div className="mx-auto w-full max-w-xs overflow-hidden rounded-3xl border border-grid bg-surface p-8">
          <Silhouette title={t.photoAlt} className="h-auto w-full" />
        </div>
        <div>
          <p className="eyebrow">{t.label}</p>
          <h2 id="about-title" className="mt-4 text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-tight tracking-[-0.02em]">
            {t.title}
          </h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-muted">
            {t.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
