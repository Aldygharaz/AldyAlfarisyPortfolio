import { Shell } from '@/components/Shell';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { HowIWork } from '@/components/sections/HowIWork';
import { Work } from '@/components/sections/Work';
import { Story } from '@/components/story/Story';
import type { Lang } from '@/lib/i18n';
import { jsonLdScript, personJsonLd } from '@/lib/seo';

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} page={{ kind: 'home' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(personJsonLd())} />
      <Story lang={lang} />
      <Work lang={lang} />
      <HowIWork lang={lang} />
      <About lang={lang} />
      <Contact lang={lang} />
    </Shell>
  );
}
