import { mailtoUrl, SITE, whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

export function Contact({ lang }: { lang: Lang }) {
  const t = getDict(lang).contact;
  return (
    <section id="contact" aria-labelledby="contact-title" data-stop="contact" className="contact on-blue">
      <div className="wrap relative">
        <h2 id="contact-title" className="max-w-[16ch] text-[clamp(2.3rem,6.6vw,6rem)]" style={{ fontStretch: '112%' }}>{t.h2}</h2>
        <p className="mt-6 max-w-[40ch] text-xl md:text-2xl">{t.sub}</p>
        <p className="mt-3 max-w-[40ch] text-lg md:text-xl">{t.privacy}</p>
        {/* Sel terakhir di sheet: alamat email, terpilih dan siap diklik. */}
        <a
          href={mailtoUrl(t.mailSubject)}
          aria-label={`${t.email}: ${SITE.email}`}
          data-mail
          className="sel mt-12 inline-flex min-h-[3.25rem] max-w-full items-center bg-paper px-[0.7em] py-[0.55em] text-[clamp(1.05rem,4.6vw,3.6rem)] font-extrabold leading-none tracking-tight text-ink outline-offset-[6px] [--sel-gap:var(--blue)] [--sel:#fff] after:!-bottom-[14px] after:!-right-[14px] hover:bg-mark active:bg-head"
        >
          {SITE.email}
        </a>
        <p className="mt-9 text-lg">
          <a href={whatsappUrl(t.whatsappText)} target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center font-bold">
            {t.whatsapp} {SITE.whatsappDisplay}
          </a>
        </p>
      </div>
    </section>
  );
}
