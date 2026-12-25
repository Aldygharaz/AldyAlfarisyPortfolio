import { ShowWall, type Tile } from '@/components/ui/ShowWall';
import { DEMOS, getDemo } from '@/content/demos';
import { WORK_ICON } from '@/content/icons';
import { PROTOTYPES } from '@/content/prototypes';
import { getDict, routes, type Lang } from '@/lib/i18n';

// Demo dan prototype dicampur supaya warnanya bergantian. Di layar lebar barisnya 3, 4, 3.
// Yang pertama tampil paling besar. Nama panjang di urutan genap: di HP itu kolom kiri, yang tidak terdorong ke tepi oleh dinding miring
const ORDER = ['pos-evo', 'tabwell', 'tillkeep', 'hrms', 'chatcart', 'roomkeep', 'doneyet', 'sanctuary', 'paytally', 'fundable'];

if (ORDER.some((slug) => !WORK_ICON[slug])) throw new Error('Ada karya tanpa ikon di content/icons.ts');
if (ORDER.length !== DEMOS.length + PROTOTYPES.length) throw new Error('Ada karya yang tidak tampil di dinding hasil');

/** Dinding hasil: semua karya terlihat dan bisa dibuka tepat setelah hero. */
export function Showcase({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const tiles = ORDER.map((slug): Tile => {
    const demo = getDemo(slug);
    return demo ? [slug, demo.name, 1] : [slug, PROTOTYPES.find((p) => p.slug === slug)!.name];
  });
  return (
    <section id="showcase" aria-labelledby="showcase-title" className="showcase">
      <div className="wrap">
        <h2 id="showcase-title" className="title">{t.showcase.title}</h2>
        <p className="mt-3 text-lg md:text-xl">{t.showcase.note}</p>
      </div>
      <ShowWall tiles={tiles} work={routes.work(lang, '')} demo={t.work.demo} prototype={t.work.prototype} />
    </section>
  );
}
