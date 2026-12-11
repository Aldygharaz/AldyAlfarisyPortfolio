import type { Metadata } from 'next';
import { DEMOS, getDemo } from '@/content/demos';
import { buildMetadata } from './seo';
import { getDict, type Lang } from './i18n';

export function caseStudyParams() {
  return DEMOS.map((d) => ({ slug: d.slug }));
}

export function caseStudyMetadata(lang: Lang, slug: string): Metadata {
  const d = getDemo(slug);
  if (!d) return {};
  const t = getDict(lang);
  return buildMetadata({
    lang,
    page: { kind: 'work', slug },
    title: `${d.name} (${t.work.demoBadge}) · ${d.headline[lang]} · Aldy Alfarisy`,
    description: d.metaDescription[lang],
    ogImage: `/og/${slug}.jpg`,
    ogLocale: t.meta.ogLocale,
  });
}
