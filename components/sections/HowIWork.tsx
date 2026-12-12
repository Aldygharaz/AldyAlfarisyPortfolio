import { getDict, type Lang } from '@/lib/i18n';

// Tiap langkah sedikit lebih lebar dari sebelumnya, mengikuti motif huruf di DESIGN.md.
const WIDTH = ['62%', '82%', '102%', '125%'];

export function HowIWork({ lang }: { lang: Lang }) {
  const t = getDict(lang).how;
  return (
    <section id="how" aria-labelledby="how-title" className="bg-head py-16 md:py-28">
      <div className="wrap">
        <h2 id="how-title" className="title">{t.title}</h2>
        <ol className="mt-10 border-2 border-ink bg-paper md:mt-16">
          {t.steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.75rem_1fr] border-b-2 border-ink last:border-b-0 md:grid-cols-[4.5rem_1fr]">
              <span aria-hidden="true" className="flex items-center justify-center border-r-2 border-ink bg-ink text-lg font-bold text-white">{i + 1}</span>
              <div className="px-4 py-6 md:grid md:grid-cols-[1.25fr_1fr] md:items-center md:gap-10 md:px-8 md:py-8">
                <h3 className="text-[clamp(1.6rem,3.4vw,3rem)]" style={{ fontStretch: WIDTH[i] }}>{s.title}</h3>
                <p className="mt-2 max-w-[38ch] text-lg leading-snug md:mt-0 md:text-xl">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
