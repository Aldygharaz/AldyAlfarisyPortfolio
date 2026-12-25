import Link from 'next/link';
import { NetSwitch } from '@/components/ui/NetSwitch';
import { WorkTag } from '@/components/ui/WorkTag';
import { getDemo } from '@/content/demos';
import { getDict, routes, type Lang } from '@/lib/i18n';

/** Demo andalan dalam satu layar: matikan internetnya, kasirnya tetap jualan. Tanpa gulir tambahan (keputusan Bos 25 Des 2026). */
export function PosStory({ lang }: { lang: Lang }) {
  const { work: t, pos } = getDict(lang);
  const d = getDemo('pos-evo')!;
  return (
    <div id="demo-pos-evo" className="pos bg-head">
      <div className="pos-top">
        <h3 className="demo-title">{d.moment!.title[lang]}</h3>
        <p>{t.forWho} {d.forWho[lang].toLowerCase()}</p>
      </div>
      <NetSwitch signs={pos.signs} says={pos.says} />
      <div className="pos-end">
        <Link prefetch={false} href={`${routes.work(lang, d.slug)}#try`} aria-label={`${t.tryDemo}: ${d.name}`} className="btn">{t.tryDemo}</Link>
        <WorkTag slug={d.slug} name={d.name} kind={t.demo} demo />
        {pos.note && <p className="moment-note">{pos.note}</p>}
      </div>
    </div>
  );
}
