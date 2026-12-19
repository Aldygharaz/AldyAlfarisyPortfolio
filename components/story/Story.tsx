import { mailtoUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

/** Hero dengan foto asli, lalu tiga kalimat tempat dinding sel tumbuh dari sheet berantakan jadi aplikasi. */
export function Story({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <div className="story on-blue">
      <section id="hero" data-stop="hero" className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <div className="hero-copy min-[900px]:max-w-[54%]">
            <h1 id="hero-title">{t.hero.h1}</h1>
            <p className="mt-6 max-w-[34rem] min-[900px]:max-w-[min(34rem,44vw)] text-lg leading-snug md:text-[1.35rem]">{t.hero.sub}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a className="btn" href={mailtoUrl(t.hero.mailSubject)}>{t.hero.ctaPrimary}</a>
              <a className="link inline-flex min-h-11 items-center font-bold" href="#work">{t.hero.ctaSecondary}</a>
            </div>
          </div>
        </div>
        <div className="hero-figure" data-figure>
          {/* Foto selalu HTML biasa: tajam, dan sama dengan atau tanpa 3D */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-photo"
            src="/photo/aldy-800.webp"
            srcSet="/photo/aldy-520.webp 520w, /photo/aldy-800.webp 800w"
            sizes="(min-width: 900px) 46vw, 280px"
            alt={t.hero.portraitAlt}
            width={800}
            height={850}
            fetchPriority="high"
          />
        </div>
      </section>

      <section id="levelup" aria-labelledby="levelup-title">
        <h2 id="levelup-title" className="sr-only">{t.levelUp.title}</h2>
        <ol>
          {t.levelUp.lines.map((line, i) => (
            <li key={line} className="step" data-stop={`line-${i + 1}`}>
              <picture className="step-still">
                <source media="(max-width: 899px)" srcSet={`/story/step-${i + 1}-m.webp`} width={780} height={1688} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/story/step-${i + 1}.webp`} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
              </picture>
              <div className="wrap relative">
                <p className="sel step-cell" data-text>{line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
