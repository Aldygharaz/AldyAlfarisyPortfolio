import { ActiveStep } from '@/components/ui/ActiveStep';
import { getDict, type Lang } from '@/lib/i18n';

// Tiap langkah sedikit lebih lebar dari sebelumnya, mengikuti motif huruf di DESIGN.md.
const WIDTH = ['62%', '82%', '102%', '125%'];

export function HowIWork({ lang }: { lang: Lang }) {
  const t = getDict(lang).how;
  return (
    <section id="how" aria-labelledby="how-title" className="how bg-head">
      <ActiveStep within="#how" />
      <div className="how-title">
        <h2 id="how-title" className="title">{t.title}</h2>
      </div>
      <ol>
        {t.steps.map((s, i) => (
          <li key={s.title} className="scene scene-right" data-stop={`how-${i + 1}`} data-step-item>
            <div className="band" data-text>
              <div className="step-row">
                <span aria-hidden="true" className="step-no">{i + 1}</span>
                <div className="px-5 py-6 md:px-8 md:py-9">
                  <h3 className="text-[clamp(1.9rem,3.4vw,3.2rem)]" style={{ fontStretch: WIDTH[i] }}>{s.title}</h3>
                  <p className="mt-3 max-w-[34ch] text-lg leading-snug md:text-[1.4rem]">{s.body}</p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
