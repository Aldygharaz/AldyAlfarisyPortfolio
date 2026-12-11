import Link from 'next/link';
import { Logo } from './Logo';
import { SITE } from '@/content/site';
import { STACK } from '@/content/stack';
import { getDict, otherLang, pathFor, type Lang, type PageKey } from '@/lib/i18n';

export function Footer({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  const alt = otherLang(lang);
  return (
    <footer className="relative z-10 border-t border-grid/70 bg-bg/80 py-12 backdrop-blur">
      <div className="container-page grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Logo className="h-6 w-auto" />
          <p className="max-w-md text-sm text-muted">{t.footer.tagline}</p>
          <div>
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">{t.footer.tools}</h2>
            <ul className="flex flex-wrap gap-2" aria-label={t.footer.tools}>
              {STACK.map((s) => (
                <li key={s.name} className="rounded-md border border-grid px-2 py-1 font-mono text-[11px] text-muted">
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-3 text-sm md:items-end">
          <ul className="flex flex-wrap gap-4">
            <li><a className="text-muted hover:text-text" href={SITE.social.linkedin} rel="me noopener" target="_blank">LinkedIn</a></li>
            <li><a className="text-muted hover:text-text" href={SITE.social.youtube} rel="me noopener" target="_blank">YouTube</a></li>
            <li><a className="text-muted hover:text-text" href={SITE.social.github} rel="me noopener" target="_blank">GitHub</a></li>
          </ul>
          <Link prefetch={false} href={pathFor(page, alt)} hrefLang={alt} lang={alt} className="text-muted underline-offset-4 hover:text-text hover:underline">
            {t.nav.switchLang}
          </Link>
          <p className="text-xs text-muted">{t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
