/** Nama ikon di public/icons.svg. Dibuat scripts/icons.mjs. */
export type IconName =
  | 'scan-barcode' | 'calendar-days' | 'id-card' | 'notebook-pen' | 'receipt-text' | 'shopping-cart' | 'key-round' | 'shirt' | 'banknote' | 'landmark'
  | 'play' | 'pencil-ruler' | 'calendar-check' | 'file-check' | 'wrench' | 'map-pin' | 'languages' | 'clock'
  | 'whatsapp' | 'linkedin' | 'youtube' | 'github'
  | 'flag-us' | 'flag-id';

/** Ikon tiap karya, menurut slug. Di sini, bukan di data karya, supaya ikut kode dan tidak menambah HTML beranda (LCP di HP). */
export const WORK_ICON: Record<string, IconName> = {
  'pos-evo': 'scan-barcode',
  hrms: 'id-card',
  sanctuary: 'calendar-days',
  tabwell: 'notebook-pen',
  tillkeep: 'receipt-text',
  chatcart: 'shopping-cart',
  roomkeep: 'key-round',
  doneyet: 'shirt',
  paytally: 'banknote',
  fundable: 'landmark',
};
