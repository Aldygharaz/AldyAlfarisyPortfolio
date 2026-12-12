import Link from 'next/link';
import { LevelCell } from './LevelCell';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { getDict, otherLang, pathFor, routes, type Lang, type PageKey } from '@/lib/i18n';

export function Header({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  const alt = otherLang(lang);
  // Di beranda cukup jangkar biasa: tidak ada navigasi ulang, dan ?3d di alamat tetap terbawa.
  const to = (id: string) => (page.kind === 'home' ? `#${id}` : routes.section(lang, id));
  const links = [
    { href: to('work'), label: t.nav.work },
    { href: to('how'), label: t.nav.how },
    { href: to('about'), label: t.nav.about },
    { href: to('contact'), label: t.nav.contact },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-line bg-paper">
      <div className="wrap flex h-full items-center gap-5">
        <Link prefetch={false} href={routes.home(lang)} aria-label={t.nav.home} className="flex h-full items-center">
          <Logo />
        </Link>
        {page.kind === 'home' && <span className="hidden min-[375px]:block"><LevelCell /></span>}
        <nav aria-label={t.nav.main} className="ml-auto flex h-full items-center">
          <ul className="hidden h-full items-center md:flex">
            {links.map((l) => (
              <li key={l.href} className="h-full">
                <a href={l.href} className="flex h-full items-center px-4 font-semibold hover:bg-head active:bg-line">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <MobileMenu label={t.nav.menu} links={links} />
          <Link
            prefetch={false}
            href={pathFor(page, alt)}
            hrefLang={alt}
            lang={alt}
            aria-label={`${t.nav.switchLangShort}, ${t.nav.switchLang}`}
            className="-mr-3 flex h-full min-w-11 items-center justify-center px-3 font-semibold hover:bg-head active:bg-line"
          >
            {t.nav.switchLangShort}
          </Link>
        </nav>
      </div>
    </header>
  );
}
