import Link from 'next/link';
import { Logo } from './Logo';
import { SITE } from '@/content/site';
import { STACK } from '@/content/stack';
import { getDict, otherLang, pathFor, type Lang, type PageKey } from '@/lib/i18n';

const SOCIAL = [
  ['LinkedIn', SITE.social.linkedin],
  ['YouTube', SITE.social.youtube],
  ['GitHub', SITE.social.github],
] as const;

export function Footer({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  const alt = otherLang(lang);
  return (
    <footer className="bg-ink py-10 text-white">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Logo />
          <p className="mt-4">{t.footer.rights}</p>
          <p className="mt-1 text-on-blue">
            {t.footer.tools}: {STACK.map((s) => s.name).join(', ')}.
          </p>
        </div>
        <ul className="-mx-2 flex flex-wrap [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:px-2 [&_a]:font-semibold">
          {SOCIAL.map(([name, href]) => (
            <li key={name}>
              <a className="link" href={href} rel="me noopener" target="_blank">{name}</a>
            </li>
          ))}
          <li>
            <Link className="link" prefetch={false} href={pathFor(page, alt)} hrefLang={alt} lang={alt}>{t.nav.switchLang}</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
