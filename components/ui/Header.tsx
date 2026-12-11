import Link from 'next/link';
import { Logo } from './Logo';
import { getDict, otherLang, pathFor, routes, type Lang, type PageKey } from '@/lib/i18n';

export function Header({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  const alt = otherLang(lang);
  const nav = [
    { id: 'work', label: t.nav.work },
    { id: 'how', label: t.nav.how },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link prefetch={false} href={routes.home(lang)} aria-label={t.nav.home} className="shrink-0 rounded-md">
          <Logo className="h-5 w-auto md:h-6" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 rounded-full border border-grid/80 bg-bg/70 px-2 py-1 backdrop-blur-md">
          <ul className="flex items-center">
            {nav.map((n, i) => (
              <li key={n.id} className={i === 1 || i === 2 ? 'hidden md:block' : ''}>
                <Link prefetch={false}
                  href={routes.section(lang, n.id)}
                  className="block rounded-full px-3 py-2 text-sm text-muted transition-colors hover:text-text"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link prefetch={false}
            href={pathFor(page, alt)}
            hrefLang={alt}
            lang={alt}
            aria-label={t.nav.switchLang}
            className="ml-1 rounded-full border border-grid px-3 py-1.5 font-mono text-xs text-text transition-colors hover:border-accent"
          >
            {t.nav.switchLangShort}
          </Link>
        </nav>
      </div>
    </header>
  );
}
