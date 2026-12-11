// Satu sumber fakta situs. Ubah di sini, bukan di komponen.

export const SITE = {
  url: 'https://www.aldyalfarisy.xyz',
  brand: 'LVL1000AI',
  brandLong: 'LVL1000AI · Applied AI',
  person: 'Aldy Alfarisy',
  email: 'aldyalfarisy24@gmail.com',
  whatsapp: '6281410538887',
  whatsappDisplay: '+62 814-1053-8887',
  /** Jumlah tes otomatis situs ini. Isi setelah Fase 5 (PLAN 5.3). null = baris Proof disembunyikan. */
  automatedChecks: null as number | null,
  social: {
    linkedin: 'https://www.linkedin.com/in/aldyalfarisy/',
    github: 'https://github.com/aldyalfarisy',
    youtube: 'https://www.youtube.com/channel/UCiIKlj45e1euRR1Y-wxMz1w',
  },
} as const;

export function mailtoUrl(subject: string): string {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
