import { SheetCanvas } from './SheetCanvas';
import { PortraitCells } from '@/components/ui/PortraitCells';
import { mailtoUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

/** Hero dan tiga kalimat berbagi satu objek: dinding sel yang berubah dari sosok Aldy jadi sheet, lalu jadi aplikasi. */
export function Story({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const [first, second] = t.hero.h1.split(/(?<=\.) /);
  return (
    <div className="story on-blue" data-story>
      <div className="stage" aria-hidden="true"><SheetCanvas /></div>

      <section id="hero" className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <div className="hero-copy min-[900px]:max-w-[54%]">
            <h1 id="hero-title">
              <span className="w-narrow">{first} </span>
              <span className="w-wide">{second}</span>
            </h1>
            <p className="mt-6 max-w-[34rem] min-[900px]:max-w-[min(34rem,44vw)] text-lg leading-snug md:text-[1.35rem]">{t.hero.sub}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a className="btn" href={mailtoUrl(t.hero.mailSubject)}>{t.hero.ctaPrimary}</a>
              <a className="link inline-flex min-h-11 items-center font-bold" href="#work">{t.hero.ctaSecondary}</a>
            </div>
          </div>
        </div>
        <div className="hero-figure" data-figure>
          {/* Layar kecil: SVG yang sudah ada di HTML, tanpa unduhan. Layar lebar: potret scene yang sama persis dengan frame pertama 3D. */}
          <PortraitCells title={t.hero.portraitAlt} className="dom-portrait min-[900px]:hidden" />
          <picture className="hidden min-[900px]:block">
            {/* GIF 1 piksel: layar kecil tidak mengunduh gambar besar ini */}
            <source media="(max-width: 899px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="dom-portrait" src="/story/hero.webp" alt={t.hero.portraitAlt} width={1080} height={1080} fetchPriority="high" />
          </picture>
        </div>
      </section>

      <section id="levelup" aria-labelledby="levelup-title">
        <h2 id="levelup-title" className="sr-only">{t.levelUp.title}</h2>
        <ol>
          {t.levelUp.lines.map((line, i) => (
            <li key={line} className="step" data-step>
              <picture className="step-still">
                <source media="(max-width: 899px)" srcSet={`/story/step-${i + 1}-m.webp`} width={780} height={1688} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/story/step-${i + 1}.webp`} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
              </picture>
              <div className="wrap relative">
                <p className="sel step-cell">{line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
