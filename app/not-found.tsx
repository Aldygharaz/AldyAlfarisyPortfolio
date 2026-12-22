import { NOT_FOUND } from '@/content/not-found';

const { en, id } = NOT_FOUND;

export const metadata = { title: `${en.title} · LVL1000AI`, robots: { index: false } };

// Next menyertakan halaman ini di data React setiap halaman, jadi markup-nya sependek mungkin. Gayanya di .lost (globals.css).
export default function NotFound() {
  return (
    <main id="main" className="on-sky lost">
      <b>LVL1000AI</b>
      <div>
        <h1>{en.title}</h1>
        <p>{en.body}</p>
        <p lang="id">{id.title}. {id.body}</p>
      </div>
      <p>
        <a className="btn" href="/">{en.home}</a>
        <a className="link" href="/id" lang="id">{id.home}</a>
      </p>
    </main>
  );
}
