import Link from 'next/link';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { SITE } from '@/content/site';
import { STACK } from '@/content/stack';
import { WhatsAppButton } from './WhatsAppButton';
import { FLAG, getDict, otherLang, pathFor, type Lang, type PageKey } from '@/lib/i18n';

const SOCIAL = [
  ['LinkedIn', 'linkedin', SITE.social.linkedin],
  ['YouTube', 'youtube', SITE.social.youtube],
  ['GitHub', 'github', SITE.social.github],
] as const;

export function Footer({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getDict(lang);
  const alt = otherLang(lang);
  return (
    <footer className="bg-ink py-10 text-white">
      <div className="wrap foot flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Logo />
          <p className="mt-4">{t.footer.rights}</p>
          <p className="mt-1 text-on-ink">
            {t.footer.tools}: {STACK.map((s) => s.name).join(', ')}.
          </p>
        </div>
        <ul className="foot-links">
          {SOCIAL.map(([name, icon, href]) => (
            <li key={name}>
              <a className="social" href={href} rel="me noopener" target="_blank" aria-label={name} title={name}><Icon name={icon} alone /></a>
            </li>
          ))}
          <li>
            <Link className="link" prefetch={false} href={pathFor(page, alt)} hrefLang={alt} lang={alt}><Icon name={FLAG[alt]} />{t.nav.switchLang}</Link>
          </li>
        </ul>
      </div>
      <WhatsAppButton lang={lang} aboveTabs={page.kind === 'home'} />
    </footer>
  );
}
