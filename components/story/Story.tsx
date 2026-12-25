import { HeroShop } from '@/components/ui/HeroShop';
import { Icon } from '@/components/ui/Icon';
import { ShopRooms } from '@/components/ui/ShopRooms';
import { getDemo } from '@/content/demos';
import { whatsappUrl } from '@/content/site';
import { getDict, routes, type Lang } from '@/lib/i18n';

// urutannya sama dengan levelUp.rooms dan DEMO di shop-scene.ts
const ROOMS = ['sanctuary', 'pos-evo', 'hrms'];
// urutannya sama dengan hero.promises
const PROMISE_ICONS = ['calendar-check', 'file-check', 'wrench'] as const;

/** Hero: kalimat di tengah dan satu toko kecil. Saat digulir, tokonya membuka jadi tiga ruangan yang bisa dimasuki (shop-scene.ts, satu kanvas untuk keduanya). */
export function Story({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <div className="story on-sky">
      <div className="walk" aria-hidden="true"><canvas /></div>
      <section id="hero" className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <div className="hero-copy">
            <h1 id="hero-title">{t.hero.h1}</h1>
            <p className="hero-sub">{t.hero.sub}</p>
            <div className="hero-ctas">
              <a className="btn" href={whatsappUrl(t.hero.whatsappText)} target="_blank" rel="noopener"><Icon name="whatsapp" />{t.hero.ctaPrimary}</a>
              <a className="link inline-flex min-h-11 items-center font-bold" href="#work">{t.hero.ctaSecondary}</a>
            </div>
            <ul className="hero-promises">
              {t.hero.promises.map((p, i) => (
                <li key={p}><Icon name={PROMISE_ICONS[i]} />{p}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hero-figure" data-figure>
          <HeroShop />
        </div>
        <p className="hero-note">
          <a className="link inline-flex min-h-11 items-center" href="#levelup">{t.hero.figureNote}</a>
        </p>
      </section>

      {/* Toko Mini: dengan 3D tiga ruangan yang bisa dimasuki (shop-scene.ts), tanpa 3D tiga gambar dengan kalimat dan tombol yang sama */}
      <section id="levelup" className="shop" aria-labelledby="levelup-title">
        <div className="shop-head">
          <h2 id="levelup-title">{t.levelUp.title}</h2>
          <p>{t.levelUp.note}</p>
        </div>
        <ShopRooms
          tabs={[t.levelUp.all, ...t.levelUp.rooms]}
          cards={ROOMS.map((slug) => {
            const d = getDemo(slug)!;
            return [`${routes.work(lang, slug)}#try`, d.moment!.title[lang], d.forWho[lang]];
          })}
          cta={t.work.tryDemo}
          enter={t.levelUp.enter}
          first={t.levelUp.first}
        />
      </section>
    </div>
  );
}
