import { ButtonLink } from '@/components/ui/Button';
import { Silhouette } from '@/components/ui/Silhouette';
import { mailtoUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

export function Hero({ lang }: { lang: Lang }) {
  const t = getDict(lang).hero;
  return (
    <section id="hero" data-act="1" className="relative flex min-h-[100svh] items-center pb-16 pt-28">
      <div className="container-page grid items-center gap-10 md:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10 max-w-2xl">
          <p className="eyebrow" data-hero-eyebrow>{t.eyebrow}</p>
          <h1 className="mt-5 text-[clamp(2.4rem,6.2vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
            {t.h1}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl" data-hero-sub>
            {t.sub}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href={mailtoUrl(t.mailSubject)}>{t.ctaPrimary}</ButtonLink>
            <ButtonLink href="#work" variant="ghost">
              {t.ctaSecondary}
            </ButtonLink>
          </div>
        </div>
        {/* Versi DOM: tampil tanpa 3D. Saat 3D aktif, Bos dirender di dalam scene dan ini disembunyikan. */}
        <div className="dom-portrait relative mx-auto w-full max-w-[22rem] md:max-w-[26rem]" aria-hidden="false">
          <div className="absolute inset-x-6 bottom-0 h-10 rounded-[50%] bg-primary/25 blur-2xl" />
          <Silhouette title={t.portraitAlt} className="relative h-auto w-full drop-shadow-[0_0_40px_rgba(47,107,255,0.25)]" />
        </div>
      </div>
    </section>
  );
}
