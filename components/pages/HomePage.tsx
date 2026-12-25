import { Shell } from '@/components/Shell';
import { About } from '@/components/sections/About';
import { ABOUT } from '@/content/about';
import { ASK } from '@/content/ask';
import { Ask } from '@/components/sections/Ask';
import { Contact } from '@/components/sections/Contact';
import { HowIWork } from '@/components/sections/HowIWork';
import { Showcase } from '@/components/sections/Showcase';
import { Work } from '@/components/sections/Work';
import { SheetCanvas } from '@/components/story/SheetCanvas';
import { Story } from '@/components/story/Story';
import type { Lang } from '@/lib/i18n';
import { jsonLdScript, personJsonLd } from '@/lib/seo';

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} page={{ kind: 'home' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(personJsonLd())} />
      {/* Setelah toko dan dinding hasil, satu dinding sel menemani sisa halaman. Urutannya dibaca dari data-stop (components/story/timeline.ts). */}
      <div className="journey" data-journey>
        <div className="stage" aria-hidden="true"><SheetCanvas /></div>
        <Story lang={lang} />
        <Showcase lang={lang} />
        <Work lang={lang} />
        <HowIWork lang={lang} />
        <About {...ABOUT[lang]} />
        <Ask t={ASK[lang]} />
        <Contact lang={lang} />
      </div>
    </Shell>
  );
}
