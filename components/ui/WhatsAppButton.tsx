import { Icon } from './Icon';
import { whatsappUrl } from '@/content/site';
import { getDict, type Lang } from '@/lib/i18n';

/** Tautan WhatsApp yang selalu ada di kanan bawah. Di beranda duduk di atas tab sheet. */
export function WhatsAppButton({ lang, aboveTabs }: { lang: Lang; aboveTabs: boolean }) {
  const t = getDict(lang).hero;
  return (
    <a className="wa" data-above-tabs={aboveTabs || undefined} href={whatsappUrl(t.whatsappText)} target="_blank" rel="noopener" aria-label={t.ctaPrimary} title={t.ctaPrimary}>
      <Icon name="whatsapp" alone />
    </a>
  );
}
