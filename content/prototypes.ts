// 7 design prototype dari folder DesignFigcraft (keputusan Bos, 21 Des 2026).
// Salinannya dibuat scripts/prototypes.mjs ke public/prototypes/<slug>/.
// Selalu disebut design prototype, bukan demo: belum ada aplikasi yang jalan di baliknya.
import type { L10n } from './demos';

export interface Prototype {
  slug: string;
  name: string;
  /** Masalahnya dalam satu kalimat, dari mulut pemilik usaha */
  problem: L10n;
  forWho: L10n;
}

export const PROTOTYPES: readonly Prototype[] = [
  {
    slug: 'tabwell',
    name: 'Tabwell',
    problem: {
      en: 'Customers owe you money, and asking for it feels awkward.',
      id: 'Pelanggan berutang, mau menagih rasanya tidak enak.',
    },
    forWho: { en: 'Shops that let regulars pay later', id: 'Toko yang pelanggannya boleh bayar belakangan' },
  },
  {
    slug: 'tillkeep',
    name: 'Tillkeep',
    problem: {
      en: 'The register freezes when the internet drops.',
      id: 'Internet mati, kasirnya ikut macet.',
    },
    forWho: { en: 'Small shops and cafes', id: 'Toko kecil dan kafe' },
  },
  {
    slug: 'chatcart',
    name: 'Chatcart',
    problem: {
      en: 'Chat orders are copied by hand, and the size or address comes out wrong.',
      id: 'Pesanan dari chat disalin satu per satu, lalu ukuran atau alamatnya salah.',
    },
    forWho: { en: 'Sellers who take orders by chat', id: 'Penjual yang menerima pesanan lewat chat' },
  },
  {
    slug: 'roomkeep',
    name: 'RoomKeep',
    problem: {
      en: 'Rent reminders get lost in chat, and an empty room goes unnoticed.',
      id: 'Tagihan sewa tenggelam di chat, dan kamar kosong tidak ketahuan.',
    },
    forWho: { en: 'Owners of rooms and small rentals', id: 'Pemilik kos dan unit sewa' },
  },
  {
    slug: 'doneyet',
    name: 'DoneYet',
    problem: {
      en: 'Customers keep calling to ask if their order is ready.',
      id: 'Pelanggan menelepon terus, menanyakan pesanannya sudah jadi atau belum.',
    },
    forWho: { en: 'Laundries, repair shops and tailors', id: 'Laundry, bengkel, dan penjahit' },
  },
  {
    slug: 'paytally',
    name: 'PayTally',
    problem: {
      en: 'Wages are worked out by hand, and staff advances get forgotten.',
      id: 'Gaji masih dihitung manual, dan kasbon karyawan suka terlupa.',
    },
    forWho: { en: 'Owners who pay staff every week', id: 'Pemilik usaha yang menggaji karyawan tiap minggu' },
  },
  {
    slug: 'fundable',
    name: 'Fundable',
    problem: {
      en: 'The business runs well, but the bank wants statements you don\'t have.',
      id: 'Usahanya jalan, tapi bank minta laporan keuangan yang belum ada.',
    },
    forWho: { en: 'Owners getting ready for a business loan', id: 'Pemilik usaha yang bersiap mengajukan pinjaman' },
  },
];
