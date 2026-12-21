import Link from 'next/link';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NavSpy } from './NavSpy';
import { getDict, pathFor, routes, type Lang, type PageKey } from '@/lib/i18n';

export function Header({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  // Di beranda cukup jangkar biasa: tidak ada navigasi ulang, dan ?3d di alamat tetap terbawa.
  const to = (id: string) => (page.kind === 'home' ? `#${id}` : routes.section(lang, id));
  const links = [
    { href: to('work'), label: t.nav.work },
    { href: to('how'), label: t.nav.how },
    { href: to('about'), label: t.nav.about },
    { href: to('contact'), label: t.nav.contact },
  ];
  return (
    // Kapsul melayang: bentuk membulat hanya di sini dan di tombol WhatsApp (DESIGN.md). Menu aktif diisi biru langit oleh NavSpy.
    <header className="fixed inset-x-0 top-0 z-40 h-14 pt-1.5">
      <div className="nav-pill">
        <Link prefetch={false} href={routes.home(lang)} aria-label={t.nav.home} className="flex min-h-11 items-center rounded-full px-4">
          <Logo />
        </Link>
        <nav aria-label={t.nav.main} className="ml-auto flex items-center md:ml-0">
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  data-spy={l.href.split('#')[1]}
                  {...(page.kind === 'work' && l.href.endsWith('#work') && { 'data-on': '' })}
                  className="nav-link"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <MobileMenu label={t.nav.menu} links={links} />
          {/* EN dan ID selalu di tempat yang sama. Yang aktif diisi warna, yang lain tautan. Tanpa bendera (DESIGN.md). */}
          <div className="lang">
            {(['en', 'id'] as const).map((l) =>
              l === lang ? (
                <span key={l} aria-current="true" className="nav-link">{l.toUpperCase()}</span>
              ) : (
                <Link key={l} prefetch={false} href={pathFor(page, l)} hrefLang={l} lang={l} aria-label={`${t.nav.switchLangShort}, ${t.nav.switchLang}`} className="nav-link">
                  {t.nav.switchLangShort}
                </Link>
              ),
            )}
          </div>
        </nav>
      </div>
      {page.kind === 'home' && <NavSpy />}
    </header>
  );
}
