import { CellReveal } from '@/components/ui/CellReveal';
import { SITE } from '@/content/site';
import { fill, getDict, type Lang } from '@/lib/i18n';

export function About({ lang }: { lang: Lang }) {
  const { about, proof } = getDict(lang);
  // Tiap bukti bertaut ke tempat yang bisa diperiksa sendiri oleh pembaca.
  const facts: { text: string; href?: string }[] = [
    { text: proof.items[0], href: '#work' },
    { text: proof.items[1], href: SITE.social.linkedin },
    { text: proof.items[2], href: SITE.social.youtube },
  ];
  if (SITE.automatedChecks !== null) facts.splice(1, 0, { text: fill(proof.checks, { n: SITE.automatedChecks }) });

  return (
    <section id="about" aria-labelledby="about-title" data-stop="about" className="about bg-paper">
      <div className="about-grid">
        <div className="about-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="about-photo"
            src="/photo/aldy-800.webp"
            srcSet="/photo/aldy-520.webp 520w, /photo/aldy-800.webp 800w"
            sizes="(min-width: 900px) 40vw, 92vw"
            alt={about.photoAlt}
            width={800}
            height={850}
            loading="lazy"
            decoding="async"
          />
          <CellReveal />
        </div>
        <div className="band" data-text>
          <h2 id="about-title" className="title">{about.title}</h2>
          <div className="mt-7 max-w-[60ch] space-y-5 text-lg md:text-xl md:leading-normal">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="mt-10 text-2xl">{about.trustTitle}</h3>
          <ul className="trust mt-4 max-w-[60ch]">
            {about.trust.map((x) => (
              <li key={x.title}>
                <strong>{x.title}</strong> {x.body}
              </li>
            ))}
          </ul>
          <h3 className="mt-10 text-2xl">{about.factsTitle}</h3>
          <ul className="facts mt-4">
            {about.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <h3 className="mt-12 text-2xl">{proof.title}</h3>
          <ul className="proof mt-4 max-w-[60ch]">
            {facts.map((f) => (
              <li key={f.text}>
                {f.href ? (
                  <a
                    href={f.href}
                    {...(f.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                    className="link flex min-h-14 items-center py-3 text-lg font-bold text-blue"
                  >
                    {f.text}
                  </a>
                ) : (
                  <span className="flex min-h-14 items-center py-3 text-lg font-bold">{f.text}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
