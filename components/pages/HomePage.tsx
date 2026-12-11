import { Shell } from '@/components/Shell';
import { Hero } from '@/components/sections/Hero';
import { LevelUp } from '@/components/sections/LevelUp';
import { Work } from '@/components/sections/Work';
import { HowIWork } from '@/components/sections/HowIWork';
import { About } from '@/components/sections/About';
import { Proof } from '@/components/sections/Proof';
import { Contact } from '@/components/sections/Contact';
import { jsonLdScript, personJsonLd } from '@/lib/seo';
import { ExperienceLoader } from '@/components/three/ExperienceLoader';
import type { Lang } from '@/lib/i18n';

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} page={{ kind: 'home' }} background={<ExperienceLoader />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(personJsonLd())} />
      <Hero lang={lang} />
      <LevelUp lang={lang} />
      <Work lang={lang} />
      <HowIWork lang={lang} />
      <About lang={lang} />
      <Proof lang={lang} />
      <Contact lang={lang} />
    </Shell>
  );
}
