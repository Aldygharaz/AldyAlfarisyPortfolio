import { Icon } from './Icon';
import { ABOUT } from '@/content/about';
import { whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

/**
 * Tautan WhatsApp yang selalu ada di kanan bawah: kapsul putih seperti navbar dengan lingkaran hijau WhatsApp.
 * Di layar lebar terbuka dengan tulisannya di awal halaman, melipat saat digulir, dan terbuka lagi saat disentuh kursor.
 */
export function WhatsAppButton({ lang, aboveTabs }: { lang: Lang; aboveTabs: boolean }) {
  const t = getDict(lang);
  return (
    <a className="wa" data-above-tabs={aboveTabs || undefined} href={whatsappUrl(t.hero.whatsappText)} target="_blank" rel="noopener">
      <span className="wa-text">
        <span><b>{t.hero.ctaPrimary}</b> {ABOUT[lang].about.facts[3]}</span>
      </span>
      <span className="wa-disc"><Icon name="whatsapp" alone /></span>
    </a>
  );
}
