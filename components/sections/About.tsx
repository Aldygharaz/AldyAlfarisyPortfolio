'use client';

import { CellReveal } from '@/components/ui/CellReveal';
import { Icon } from '@/components/ui/Icon';
import type { ABOUT } from '@/content/about';
import type { IconName } from '@/content/icons';
import { SITE } from '@/content/site';
import { fill } from '@/lib/fill';

// urutannya sama dengan about.facts
const FACT_ICONS = ['map-pin', 'languages', 'whatsapp', 'clock'] as const;

export function About({ about, proof }: (typeof ABOUT)['en']) {
  'use no memo'; // isinya tidak pernah berubah, jadi kode memo hanya memperbesar berkas halaman
  // Tiap bukti bertaut ke tempat yang bisa diperiksa sendiri oleh pembaca.
  const facts: { text: string; href?: string; icon?: IconName }[] = [
    { text: proof.items[0], href: '#work' },
    { text: proof.items[1], href: SITE.social.linkedin, icon: 'linkedin' },
    { text: proof.items[2], href: SITE.social.youtube, icon: 'youtube' },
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
            {about.facts.map((f, i) => (
              <li key={f}><Icon name={FACT_ICONS[i]} />{f}</li>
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
                    className="link proof-row text-blue"
                  >
                    {f.icon && <Icon name={f.icon} />}
                    {f.text}
                  </a>
                ) : (
                  <span className="proof-row">{f.text}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
