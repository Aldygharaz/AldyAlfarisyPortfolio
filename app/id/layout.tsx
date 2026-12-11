import type { ReactNode } from 'react';

const setLang = `document.documentElement.lang='id'`;

export default function IdLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: setLang }} />
      {children}
    </>
  );
}
