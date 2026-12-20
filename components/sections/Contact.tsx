import { mailtoUrl, SITE, whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

export function Contact({ lang }: { lang: Lang }) {
  const t = getDict(lang).contact;
  return (
    <section id="contact" aria-labelledby="contact-title" data-stop="contact" className="contact on-sky">
      <div className="wrap relative">
        <h2 id="contact-title" className="max-w-[16ch] text-[clamp(2.3rem,6.6vw,6rem)]" style={{ fontStretch: '112%' }}>{t.h2}</h2>
        <p className="mt-6 max-w-[40ch] text-xl md:text-2xl">{t.sub}</p>
        <p className="mt-3 max-w-[40ch] text-lg md:text-xl">{t.privacy}</p>
        {/* Sel terakhir di sheet: WhatsApp, terpilih dan siap diklik. Dinding mendarat di sini (data-mail). */}
        <a
          href={whatsappUrl(t.whatsappText)}
          target="_blank"
          rel="noopener"
          aria-label={`${t.whatsapp}: ${SITE.whatsappDisplay}`}
          data-mail
          className="sel mt-12 inline-flex min-h-[3.25rem] max-w-full items-center bg-paper px-[0.7em] py-[0.55em] text-[clamp(1.3rem,6vw,3.6rem)] font-extrabold leading-none tracking-tight text-ink outline-offset-[6px] [--sel-gap:var(--sky)] [--sel:var(--blue)] after:!-bottom-[14px] after:!-right-[14px] hover:bg-mark active:bg-head"
        >
          {t.whatsapp}
        </a>
        <p className="mt-9 text-lg">WhatsApp {SITE.whatsappDisplay}</p>
        <p className="mt-1 text-lg">
          <a href={mailtoUrl(t.mailSubject)} className="link inline-flex min-h-11 items-center font-bold">
            {t.email}
          </a>
        </p>
      </div>
    </section>
  );
}
