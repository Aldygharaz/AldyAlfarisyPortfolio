import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { en } from '@/content/en';
import { id } from '@/content/id';

export const metadata = { title: `${en.notFound.title} · LVL1000AI`, robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="on-blue flex min-h-[100svh] flex-col">
      <div className="wrap flex flex-1 flex-col justify-between gap-12 py-8">
        <Logo />
        <div>
          <h1 className="text-[clamp(2.6rem,9vw,8rem)]" style={{ fontStretch: '62%' }}>{en.notFound.title}</h1>
          <p className="mt-5 text-xl">{en.notFound.body}</p>
          <p lang="id" className="mt-1 text-xl">{id.notFound.title}. {id.notFound.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link className="btn" href="/">{en.notFound.home}</Link>
          <Link className="link inline-flex min-h-11 items-center font-bold" href="/id" lang="id">{id.notFound.home}</Link>
        </div>
      </div>
    </main>
  );
}
