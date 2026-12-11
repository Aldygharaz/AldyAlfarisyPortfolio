import { ButtonLink } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { en } from '@/content/en';
import { id } from '@/content/id';

export const metadata = { title: `${en.notFound.title} · LVL1000AI`, robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo className="h-6 w-auto" />
      <p className="eyebrow">{en.notFound.eyebrow}</p>
      <h1 className="text-[clamp(2.2rem,6vw,4rem)] font-semibold tracking-[-0.03em]">{en.notFound.title}</h1>
      <p className="max-w-md text-muted">{en.notFound.body}</p>
      <p lang="id" className="max-w-md text-sm text-muted">{id.notFound.title}. {id.notFound.body}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">{en.notFound.home}</ButtonLink>
        <ButtonLink href="/id" variant="ghost" lang="id">{id.notFound.home}</ButtonLink>
      </div>
    </main>
  );
}
