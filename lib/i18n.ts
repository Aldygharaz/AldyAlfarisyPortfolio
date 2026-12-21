import { en, type Dict } from '@/content/en';
import { id } from '@/content/id';
import type { Lang } from '@/content/demos';

export type { Lang };
export const LANGS: readonly Lang[] = ['en', 'id'];

export function getDict(lang: Lang): Dict {
  return lang === 'id' ? id : en;
}

/** Satu-satunya peta rute EN <-> ID (PLAN 5.1). Slug demo sama di kedua bahasa. */
export const routes = {
  home: (lang: Lang) => (lang === 'id' ? '/id' : '/'),
  work: (lang: Lang, slug: string) => (lang === 'id' ? `/id/karya/${slug}` : `/work/${slug}`),
  section: (lang: Lang, hash: string) => `${lang === 'id' ? '/id' : '/'}#${hash}`,
};

export type PageKey = { kind: 'home' } | { kind: 'work'; slug: string };

export function pathFor(page: PageKey, lang: Lang): string {
  return page.kind === 'home' ? routes.home(lang) : routes.work(lang, page.slug);
}

/** Bendera di tombol bahasa. Amerika untuk EN karena ejaan situsnya Amerika. */
export const FLAG = { en: 'flag-us', id: 'flag-id' } as const;

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'id' : 'en';
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
