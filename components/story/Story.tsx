import type { ReactNode } from 'react';
import { FolderCells } from '@/components/ui/FolderCells';
import { Icon } from '@/components/ui/Icon';
import { whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

// urutannya sama dengan hero.promises
const PROMISE_ICONS = ['calendar-check', 'file-check', 'wrench'] as const;

/** Hero: kalimat di tengah dan satu folder dari sel. Saat digulir, folder meledak jadi sheet, lalu (setelah dinding hasil, children) sheet jadi aplikasi. */
export function Story({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = getDict(lang);
  return (
    <div className="story on-sky">
      <section id="hero" data-stop="hero" className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <div className="hero-copy">
            <h1 id="hero-title">{t.hero.h1}</h1>
            <p className="hero-sub">{t.hero.sub}</p>
            <div className="hero-ctas">
              <a className="btn" href={whatsappUrl(t.hero.whatsappText)} target="_blank" rel="noopener"><Icon name="whatsapp" />{t.hero.ctaPrimary}</a>
              <a className="link inline-flex min-h-11 items-center font-bold" href="#work">{t.hero.ctaSecondary}</a>
            </div>
            <ul className="hero-promises">
              {t.hero.promises.map((p, i) => (
                <li key={p}><Icon name={PROMISE_ICONS[i]} />{p}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hero-figure" data-figure>
          <FolderCells className="hero-folder" />
        </div>
        <p className="hero-note">
          <a className="link inline-flex min-h-11 items-center" href="#work">{t.hero.figureNote}</a>
        </p>
      </section>

      {children}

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
