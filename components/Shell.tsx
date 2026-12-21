import type { ReactNode } from 'react';
import { Footer } from '@/components/ui/Footer';
import { Header } from '@/components/ui/Header';
import { HtmlLang } from '@/components/ui/HtmlLang';
import { getDict, type Lang, type PageKey } from '@/lib/i18n';

export function Shell({ lang, page, children }: { lang: Lang; page: PageKey; children: ReactNode }) {
  return (
    <div lang={lang}>
      <HtmlLang lang={lang} />
      <a href="#main" className="skip-link">{getDict(lang).nav.skip}</a>
      <Header lang={lang} page={page} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer lang={lang} page={page} />
    </div>
  );
}
