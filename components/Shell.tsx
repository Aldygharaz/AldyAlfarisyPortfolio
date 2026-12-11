import type { ReactNode } from 'react';
import { Header } from '@/components/ui/Header';
import { Footer } from '@/components/ui/Footer';
import { XpBar } from '@/components/ui/XpBar';
import { getDict, type Lang, type PageKey } from '@/lib/i18n';

export function Shell({ lang, page, children, background }: { lang: Lang; page: PageKey; children: ReactNode; background?: ReactNode }) {
  const t = getDict(lang);
  return (
    <div lang={lang} className="relative">
      <a href="#main" className="skip-link">{t.nav.skip}</a>
      {background}
      <Header lang={lang} page={page} />
      <XpBar label={t.xp} />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        {children}
      </main>
      <Footer lang={lang} page={page} />
    </div>
  );
}
