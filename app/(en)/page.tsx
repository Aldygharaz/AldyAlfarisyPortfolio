import { HomePage } from '@/components/pages/HomePage';
import { en } from '@/content/en';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  lang: 'en',
  page: { kind: 'home' },
  title: en.meta.title,
  description: en.meta.description,
  ogLocale: en.meta.ogLocale,
});

export default function Page() {
  return <HomePage lang="en" />;
}
