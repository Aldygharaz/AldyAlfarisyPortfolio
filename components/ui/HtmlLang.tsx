'use client';

import { useEffect } from 'react';
import type { Lang } from '@/lib/i18n';

/** Pindah bahasa tidak memuat ulang halaman, jadi <html lang> diganti di sini. Muatan pertama sudah benar dari scripts/postbuild.mjs. */
export function HtmlLang({ lang }: { lang: Lang }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
