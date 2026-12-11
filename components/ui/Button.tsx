import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type Variant = 'primary' | 'ghost';

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-[0.95rem] font-semibold transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-0.5 active:translate-y-0';
const styles: Record<Variant, string> = {
  primary: 'bg-primary-strong text-white hover:brightness-90 shadow-[0_8px_30px_-12px_var(--primary)]',
  ghost: 'border border-grid bg-surface/60 text-text hover:border-accent/70 hover:bg-surface-2 backdrop-blur',
};

export function ButtonLink({
  href,
  variant = 'primary',
  children,
  className = '',
  ...rest
}: { href: string; variant?: Variant; children: ReactNode; className?: string } & Omit<ComponentProps<'a'>, 'href'>) {
  const cls = `${base} ${styles[variant]} ${className}`;
  const external = /^(https?:|mailto:|tel:)/.test(href);
  if (external) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...(rest as object)}>
      {children}
    </Link>
  );
}
