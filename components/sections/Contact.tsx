import { ButtonLink } from '@/components/ui/Button';
import { mailtoUrl, SITE, whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

export function Contact({ lang }: { lang: Lang }) {
  const t = getDict(lang).contact;
  return (
    <section id="contact" data-act="7" aria-labelledby="contact-title" className="relative scroll-mt-20 py-28 md:py-40">
      <div className="container-page">
        <div className="mx-auto max-w-3xl rounded-3xl border border-grid bg-surface/80 p-8 text-center backdrop-blur md:p-14">
          <p className="eyebrow">{t.label}</p>
          <h2 id="contact-title" className="mt-5 text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-tight tracking-[-0.02em] text-balance">
            {t.h2}
          </h2>
          <p className="mt-4 text-lg text-muted">{t.sub}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href={mailtoUrl(t.mailSubject)}>
              {t.email}
            </ButtonLink>
            <ButtonLink href={whatsappUrl(t.whatsappText)} variant="ghost" target="_blank" rel="noopener">
              {t.whatsapp}
            </ButtonLink>
          </div>
          <p className="mt-6 font-mono text-sm text-muted">
            <a href={`mailto:${SITE.email}`} className="hover:text-text">{SITE.email}</a>
            <span aria-hidden="true"> · </span>
            <a href={whatsappUrl(t.whatsappText)} target="_blank" rel="noopener" className="hover:text-text">{SITE.whatsappDisplay}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
