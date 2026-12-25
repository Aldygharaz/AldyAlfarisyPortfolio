import { ActiveStep } from '@/components/ui/ActiveStep';
import { getDict, type Lang } from '@/lib/i18n';

// Tiap langkah sedikit lebih lebar dari sebelumnya, mengikuti motif huruf di DESIGN.md.
const WIDTH = ['62%', '82%', '102%', '125%'];

export function HowIWork({ lang }: { lang: Lang }) {
  const t = getDict(lang).how;
  return (
    <section id="how" aria-labelledby="how-title" className="how bg-head">
      <ActiveStep within="#how" />
      {/* satu ruangan yang dibangun selama empat langkah (how-scene.ts); tanpa 3D, tiap langkah memakai gambar diamnya */}
      <div className="how-stage" aria-hidden="true"><canvas /></div>
      <div className="how-title">
        <h2 id="how-title" className="title">{t.title}</h2>
      </div>
      <ol>
        {t.steps.map((s, i) => (
          <li key={s.title} className="scene scene-right" data-step-item>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/story/work-${i + 1}.webp`} alt="" width={800} height={667} loading="lazy" />
            <div className="band" data-text>
              <div className="step-row">
                <span aria-hidden="true" className="step-no">{i + 1}</span>
                <div>
                  <h3 style={{ fontStretch: WIDTH[i] }}>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
