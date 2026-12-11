import { HomePage } from '@/components/pages/HomePage';
import { id } from '@/content/id';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  lang: 'id',
  page: { kind: 'home' },
  title: id.meta.title,
  description: id.meta.description,
  ogLocale: id.meta.ogLocale,
});

export default function Page() {
  return <HomePage lang="id" />;
}
