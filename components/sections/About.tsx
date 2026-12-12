import { PortraitCells } from '@/components/ui/PortraitCells';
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
    <section id="about" aria-labelledby="about-title" className="bg-paper">
      <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative h-[20rem] overflow-hidden bg-blue sm:h-[26rem] lg:h-auto">
          <PortraitCells title={about.photoAlt} className="absolute inset-0 h-full w-full" />
        </div>
        <div className="px-[clamp(1.125rem,4vw,5rem)] py-14 lg:py-28">
          <h2 id="about-title" className="title">{about.title}</h2>
          <div className="mt-7 max-w-[60ch] space-y-5 text-lg md:text-xl md:leading-normal">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="mt-14 text-2xl">{proof.title}</h3>
          <ul className="mt-4 max-w-[60ch] border-t-2 border-ink">
            {facts.map((f) => (
              <li key={f.text} className="border-b border-line">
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
