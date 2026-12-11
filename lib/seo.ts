import type { Metadata } from 'next';
import { SITE } from '@/content/site';
import { pathFor, type Lang, type PageKey } from './i18n';

const abs = (path: string) => `${SITE.url}${path === '/' ? '' : path}`;

export function buildMetadata(opts: {
  lang: Lang;
  page: PageKey;
  title: string;
  description: string;
  ogImage?: string;
  ogLocale: string;
}): Metadata {
  const self = pathFor(opts.page, opts.lang);
  const enPath = pathFor(opts.page, 'en');
  const idPath = pathFor(opts.page, 'id');
  const image = opts.ogImage ?? '/og/home.jpg';
  return {
    metadataBase: new URL(SITE.url),
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: abs(self),
      languages: { en: abs(enPath), id: abs(idPath), 'x-default': abs(enPath) },
    },
    openGraph: {
      type: 'website',
      url: abs(self),
      siteName: SITE.brandLong,
      title: opts.title,
      description: opts.description,
      locale: opts.ogLocale,
      images: [{ url: image, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: [image] },
    robots: { index: true, follow: true },
  };
}

export function personJsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE.url}/#person`,
      name: SITE.person,
      url: SITE.url,
      jobTitle: 'Founder, LVL1000AI',
      worksFor: { '@id': `${SITE.url}/#org` },
      sameAs: Object.values(SITE.social),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE.url}/#org`,
      name: SITE.brand,
      alternateName: SITE.brandLong,
      url: SITE.url,
      founder: { '@id': `${SITE.url}/#person` },
      logo: `${SITE.url}/logo.svg`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      name: SITE.brandLong,
      url: SITE.url,
      inLanguage: ['en', 'id'],
      publisher: { '@id': `${SITE.url}/#org` },
    },
  ];
}

/** SoftwareApplication tanpa offers, aggregateRating, atau review (PLAN 9). */
export function demoJsonLd(opts: { name: string; description: string; url: string; pageUrl: string; image: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: opts.name,
    description: opts.description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web browser',
    url: opts.url,
    image: `${SITE.url}${opts.image}`,
    mainEntityOfPage: opts.pageUrl,
    author: { '@id': `${SITE.url}/#person` },
  };
}

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
