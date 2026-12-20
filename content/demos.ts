// Data 3 working demo (PLAN 5.4). Tujuh lainnya design prototype, di content/prototypes.ts.
// Sumber teks: 4 demo utama dari "Draf 4 Studi Kasus EN.docx", 3 lainnya dari situs lama (lib/caseStudies.ts).
// Jangan menambah klaim, angka, atau fitur AI. Ketiganya disebut working demo.

export type Lang = 'en' | 'id';
export type L10n = Record<Lang, string>;
export type L10nList = Record<Lang, string[]>;

export type DemoSlug = 'pos-evo' | 'hrms' | 'sanctuary';

export interface Demo {
  slug: DemoSlug;
  name: string;
  /** Judul studi kasus, satu kalimat masalah */
  headline: L10n;
  /** Masalahnya dalam satu kalimat, dari mulut calon klien */
  problem: L10n;
  /** Tiga demo utama di beranda. Gambarnya dari scripts/demo-shots.cjs. */
  moment?: { title: L10n; does: L10n; callout: L10n; tab: L10n };
  /** Bahasa layar demonya, supaya pengunjung tidak kaget */
  speaks: Lang;
  /** Demo live sedang rusak: tombolnya disembunyikan. Cek dengan scripts/check-demos.cjs. */
  down?: true;
  forWho: L10n;
  /** "A common situation" */
  situation: L10n;
  /** "What I built" */
  what: L10n;
  /** "What changes for the owner" */
  changes: L10nList;
  also?: L10n;
  note?: L10n;
  /** Langkah di demo asli, dengan nama tombol yang benar-benar ada. Dijalankan scripts/check-demos.cjs. */
  tryIt: L10nList;
  builtWith: string[];
  url: string;
  poster: string;
  poster800: string;
  phone: string;
  /** id bangunan di kota 3D */
  building3d: string;
  metaDescription: L10n;
}

export const DEMOS: readonly Demo[] = [
  {
    slug: 'pos-evo',
    name: 'Sokara POS EVO',
    headline: {
      en: 'A point of sale that keeps selling when the internet drops',
      id: 'Kasir yang tetap jualan walau internet mati',
    },
    problem: {
      en: 'The internet drops at the busiest hour and the cashier stops.',
      id: 'Internet mati di jam paling ramai, kasir ikut berhenti.',
    },
    forWho: { en: 'Shops, minimarkets and cafes', id: 'Toko, minimarket, dan kafe' },
    moment: {
      title: { en: 'Keep selling when the internet drops', id: 'Tetap jualan saat internet mati' },
      does: { en: 'Every sale is saved on the device first, and sent on when the connection is back.', id: 'Setiap penjualan disimpan di perangkat dulu, lalu dikirim saat koneksi kembali.' },
      callout: { en: 'No internet, and the customer still pays and gets a receipt.', id: 'Internet mati, pelanggan tetap bisa bayar dan dapat struk.' },
      tab: { en: 'No internet', id: 'Internet mati' },
    },
    speaks: 'id',
    situation: {
      en: 'A shop runs its cashier on a web app and tracks stock in a Google Sheet. The internet drops at the busiest hour, the cashier stops, and the sheet is out of date by evening.',
      id: 'Sebuah toko menjalankan kasir di aplikasi web dan mencatat stok di Google Sheet. Internet mati di jam paling ramai, kasir berhenti, dan sheet-nya sudah tidak akurat saat malam.',
    },
    what: {
      en: 'A cashier app that saves every sale on the device first and keeps working with no connection. When the internet comes back, it sends the queued sales to Google Sheets on its own, retrying until they arrive.',
      id: 'Aplikasi kasir yang menyimpan setiap penjualan di perangkat lebih dulu dan tetap jalan tanpa koneksi. Saat internet kembali, penjualan yang tertunda dikirim sendiri ke Google Sheets, dicoba ulang sampai masuk.',
    },
    changes: {
      en: [
        'The cashier never has to stop because of the internet',
        'Sales land in the Google Sheet the owner already uses',
        'The app blocks selling an item that is out of stock, instead of finding out later',
        'Every change is recorded in an audit log',
      ],
      id: [
        'Kasir tidak perlu berhenti karena internet',
        'Penjualan masuk ke Google Sheet yang sudah dipakai pemilik',
        'Aplikasi menolak menjual barang yang stoknya habis, bukan ketahuan belakangan',
        'Setiap perubahan tercatat di riwayat audit',
      ],
    },
    also: {
      en: 'Also included: barcode scanner support, customers and loyalty points, stock movements, sales analytics.',
      id: 'Juga ada: dukungan scanner barcode, pelanggan dan poin loyalitas, pergerakan stok, analitik penjualan.',
    },
    tryIt: {
      en: [
        'Press "Masuk sebagai Demo" (demo login). Open "Kasir (POS)" and press "Mulai Berjualan" (start selling).',
        'Tap a few products, then turn off your internet.',
        'Press "Bayar" (pay), "Uang Pas" (exact cash), then "Konfirmasi Pembayaran" (confirm). The receipt still comes out.',
      ],
      id: [
        'Tekan "Masuk sebagai Demo". Buka "Kasir (POS)" dan tekan "Mulai Berjualan".',
        'Pilih beberapa barang, lalu matikan internet Anda.',
        'Tekan "Bayar", "Uang Pas", lalu "Konfirmasi Pembayaran". Struknya tetap keluar.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'PWA', 'IndexedDB', 'Google Apps Script'],
    url: 'https://pos.aldyalfarisy.my.id/',
    poster: '/demos/pos-evo/poster.webp',
    poster800: '/demos/pos-evo/poster-800.webp',
    phone: '/demos/pos-evo/phone.webp',
    building3d: 'bld_pos',
    metaDescription: {
      en: 'A demo point of sale that keeps selling when the internet drops and syncs sales to Google Sheets when it comes back.',
      id: 'Demo kasir yang tetap jualan walau internet mati, lalu mengirim penjualan ke Google Sheets saat koneksi kembali.',
    },
  },
  {
    slug: 'hrms',
    name: 'Sokara HRMS',
    headline: {
      en: 'A shift schedule that will not let you burn out your best people',
      id: 'Jadwal shift yang tidak membiarkan karyawan terbaik Anda kelelahan',
    },
    problem: {
      en: 'A closing shift, then an opening shift, and nobody notices until someone quits.',
      id: 'Shift tutup lalu shift buka besok paginya, dan tidak ada yang sadar sampai ada yang resign.',
    },
    forWho: { en: 'Cafes, restaurants and clinics with shifts', id: 'Kafe, restoran, dan klinik dengan shift' },
    moment: {
      title: { en: 'Catch a bad shift before it goes out', id: 'Jadwal yang salah ketahuan sebelum dibagikan' },
      does: { en: 'The app checks the whole roster for rest time, clashes and overtime while you plan it.', id: 'Aplikasi memeriksa waktu istirahat, bentrok, dan lembur selagi jadwalnya disusun.' },
      callout: { en: 'Closing on Monday, then opening on Tuesday. The app flags it: under 7 hours of rest.', id: 'Senin tutup toko, Selasa pagi sudah masuk. Aplikasi menandainya: istirahat kurang dari 7 jam.' },
      tab: { en: 'Bad shifts', id: 'Jadwal salah' },
    },
    speaks: 'id',
    situation: {
      en: 'A coffee chain with several branches plans shifts in a shared spreadsheet. Someone ends up working a closing shift and then an opening shift the next morning, and nobody notices until they quit.',
      id: 'Jaringan kedai kopi dengan beberapa cabang menyusun shift di spreadsheet bersama. Seseorang kebagian shift tutup lalu shift buka besok paginya, dan tidak ada yang sadar sampai orang itu resign.',
    },
    what: {
      en: 'A scheduling and attendance app that checks every roster before it is published. It flags staff who are unavailable, back-to-back shifts without enough rest, understaffed stations and overtime risk, and it can balance the roster automatically.',
      id: 'Aplikasi jadwal dan absensi yang memeriksa setiap roster sebelum diterbitkan. Aplikasi menandai staf yang berhalangan, shift beruntun tanpa cukup istirahat, pos yang kekurangan orang, dan risiko lembur, lalu bisa menyeimbangkan roster secara otomatis.',
    },
    changes: {
      en: [
        'Fatigue and understaffing are caught before the week starts, not after',
        'Staff can swap shifts or pick up open shifts inside the app',
        'Attendance, overtime and payroll live in the same app as the schedule',
        'Payroll exports a ready-to-upload bank transfer file',
      ],
      id: [
        'Kelelahan dan kekurangan staf ketahuan sebelum minggu dimulai, bukan sesudahnya',
        'Staf bisa tukar shift atau mengambil shift kosong di dalam aplikasi',
        'Absensi, lembur, dan gaji ada di aplikasi yang sama dengan jadwal',
        'Penggajian menghasilkan file transfer bank yang siap diunggah',
      ],
    },
    note: {
      en: 'Payroll and overtime rules in this demo follow Indonesian regulations. The scheduling engine is separate from the screens, so the rules can be changed for another country.',
      id: 'Aturan gaji dan lembur di demo ini mengikuti regulasi Indonesia. Mesin jadwalnya terpisah dari tampilan, jadi aturannya bisa diubah untuk negara lain.',
    },
    tryIt: {
      en: [
        'Open "Kalender Shift" (shift calendar) in the menu.',
        'Click Monday for Dimas Prasetyo and choose "Closing". Tuesday gets a warning: "Rest < 7j", under 7 hours of rest.',
        'Press "Auto-Fix" and the red "Bentrok" (clash) on Thursday is gone.',
      ],
      id: [
        'Buka "Kalender Shift" di menu.',
        'Klik hari Senin di baris Dimas Prasetyo dan pilih "Closing". Hari Selasa langsung diberi peringatan "Rest < 7j", istirahat kurang dari 7 jam.',
        'Tekan "Auto-Fix", dan tanda merah "Bentrok" di hari Kamis hilang.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'Rules engine', 'Manager and employee roles'],
    url: 'https://hrms.aldyalfarisy.my.id/',
    poster: '/demos/hrms/poster.webp',
    poster800: '/demos/hrms/poster-800.webp',
    phone: '/demos/hrms/phone.webp',
    building3d: 'bld_hrms',
    metaDescription: {
      en: 'A demo shift scheduling and attendance app that flags fatigue and understaffing before the roster is published.',
      id: 'Demo aplikasi jadwal shift dan absensi yang menandai kelelahan dan kekurangan staf sebelum roster diterbitkan.',
    },
  },
  {
    slug: 'sanctuary',
    name: 'Sokara Sanctuary',
    headline: {
      en: 'Two clients, one therapist, same 3 pm slot. Here is why it keeps happening.',
      id: 'Dua tamu, satu terapis, jam 3 sore yang sama. Ini sebabnya terus terjadi.',
    },
    problem: {
      en: 'The sheet knows the therapist is free, but not that the room is taken.',
      id: 'Sheet tahu terapisnya kosong, tapi tidak tahu ruangannya terpakai.',
    },
    forWho: { en: 'Spas, salons and clinics', id: 'Spa, salon, dan klinik' },
    moment: {
      title: { en: 'Stop booking two clients into one slot', id: 'Tidak ada lagi dua tamu di jam yang sama' },
      does: { en: 'The app checks the therapist, the room and the cleaning time before it says yes.', id: 'Aplikasi memeriksa terapis, ruangan, dan waktu bersih-bersih sebelum menerima booking.' },
      callout: { en: '3 pm is already taken. The app offers 4 pm instead.', id: 'Jam 3 sore sudah terisi. Aplikasi menawarkan jam 4.' },
      tab: { en: 'Double booking', id: 'Booking bentrok' },
    },
    speaks: 'en',
    situation: {
      en: 'A spa takes bookings by message and writes them in a spreadsheet. The sheet knows the therapist is free, but not that the only facial machine is already booked, or that the room needs 15 minutes to be cleaned.',
      id: 'Sebuah spa menerima booking lewat pesan lalu mencatatnya di spreadsheet. Sheet tahu terapisnya kosong, tapi tidak tahu satu-satunya alat facial sudah dipakai, atau ruangan butuh 15 menit untuk dibersihkan.',
    },
    what: {
      en: 'A booking engine that checks every rule at once before confirming: therapist working hours, room and equipment availability, and preparation and cleaning buffers. If a slot clashes, it suggests the best alternative times.',
      id: 'Mesin booking yang memeriksa semua aturan sekaligus sebelum mengonfirmasi: jam kerja terapis, ketersediaan ruangan dan alat, serta jeda persiapan dan pembersihan. Kalau jadwalnya bentrok, sistem menyarankan jam lain yang paling cocok.',
    },
    changes: {
      en: [
        'Double bookings across therapists, rooms and equipment are blocked at the source',
        'Cancelled slots are offered to the waitlist automatically, first come first served',
        'The owner sees where bookings bottleneck and how fairly work is spread across staff',
      ],
      id: [
        'Booking ganda untuk terapis, ruangan, dan alat dicegah sejak awal',
        'Jadwal yang batal ditawarkan ke daftar tunggu secara otomatis, siapa cepat dia dapat',
        'Pemilik melihat di mana booking menumpuk dan seberapa adil pembagian kerja staf',
      ],
    },
    also: {
      en: 'Four views: landing page, visitor booking, staff schedule, and owner dashboard.',
      id: 'Empat tampilan: halaman depan, booking pengunjung, jadwal staf, dan dashboard pemilik.',
    },
    tryIt: {
      en: [
        'Press "Reserve your sanctuary", then "Select" on the first treatment.',
        'Pick a therapist who is available.',
        'Choose a time marked "Booked". The app refuses and offers other times.',
      ],
      id: [
        'Tekan "Reserve your sanctuary", lalu "Select" di perawatan pertama.',
        'Pilih terapis yang tersedia ("Available").',
        'Pilih jam yang bertanda "Booked" (sudah terisi). Aplikasi menolak dan menawarkan jam lain.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'Constraint engine', 'Vitest'],
    url: 'https://spa.aldyalfarisy.my.id/',
    poster: '/demos/sanctuary/poster.webp',
    poster800: '/demos/sanctuary/poster-800.webp',
    phone: '/demos/sanctuary/phone.webp',
    building3d: 'bld_sanctuary',
    metaDescription: {
      en: 'A demo spa booking engine that checks therapists, rooms, equipment and cleaning buffers before confirming a slot.',
      id: 'Demo mesin booking spa yang memeriksa terapis, ruangan, alat, dan jeda pembersihan sebelum mengonfirmasi jadwal.',
    },
  },
] as const;

export const DEMO_SLUGS = DEMOS.map((d) => d.slug);

export function getDemo(slug: string): Demo | undefined {
  return DEMOS.find((d) => d.slug === slug);
}
