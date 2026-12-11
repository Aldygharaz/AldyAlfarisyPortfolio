import type { MetadataRoute } from 'next';
import { DEMOS } from '@/content/demos';
import { SITE } from '@/content/site';
import { pathFor, type PageKey } from '@/lib/i18n';

export const dynamic = 'force-static';

const abs = (p: string) => `${SITE.url}${p === '/' ? '' : p}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: PageKey[] = [{ kind: 'home' }, ...DEMOS.map((d) => ({ kind: 'work' as const, slug: d.slug }))];
  return pages.flatMap((page) =>
    (['en', 'id'] as const).map((lang) => ({
      url: abs(pathFor(page, lang)),
      changeFrequency: 'monthly' as const,
      priority: page.kind === 'home' ? 1 : 0.7,
      alternates: { languages: { en: abs(pathFor(page, 'en')), id: abs(pathFor(page, 'id')) } },
    })),
  );
}
