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
  /** Judul di hasil pencarian: menyebut jenis aplikasinya. Judul di halamannya `moment.title`. */
  headline: L10n;
  /** Masalahnya dalam satu kalimat, dari mulut calon klien. Tampil di tiga ruangan; hasilnya di bagian demo. */
  problem: L10n;
  /** Tiga demo utama di beranda. Gambarnya dari scripts/demo-shots.cjs. */
  moment?: { title: L10n; sheet?: L10n; app?: L10n; callout: L10n; tab: L10n };
  /** Bahasa layar demonya, supaya pengunjung tidak kaget */
  speaks: Lang;
  /** Demo live sedang rusak: tombolnya disembunyikan. Cek dengan scripts/check-demos.cjs. */
  down?: true;
  forWho: L10n;
  /** "The problem" */
  situation: L10n;
  /** "What the app does" */
  what: L10n;
  /** "What changes for you" */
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
      en: 'A register that keeps selling when the internet drops',
      id: 'Kasir yang tetap jualan saat internet mati',
    },
    problem: {
      en: 'The internet drops at the busiest hour and the register stops.',
      id: 'Internet mati di jam paling ramai, kasir ikut berhenti.',
    },
    forWho: { en: 'Shops, convenience stores and cafes', id: 'Toko, minimarket, dan kafe' },
    moment: {
      title: { en: 'Keep selling when the internet drops', id: 'Tetap jualan saat internet mati' },
      callout: { en: 'No internet, and the customer still pays and gets a receipt.', id: 'Internet mati, pelanggan tetap bisa bayar dan dapat struk.' },
      tab: { en: 'No internet', id: 'Internet mati' },
    },
    speaks: 'id',
    situation: {
      en: 'The register is a web app and the stock sits in a Google Sheet. At the busiest hour the internet drops. The register stops, and by evening the sheet is out of date.',
      id: 'Kasirnya aplikasi web, stoknya dicatat di Google Sheet. Di jam paling ramai, internet mati. Kasir ikut berhenti, dan malamnya catatan stok sudah tidak cocok.',
    },
    what: {
      en: 'A register app that saves every sale on the device first, so it keeps working with no internet. When the connection is back, the waiting sales go to Google Sheets on their own. If sending fails, it tries again until they arrive.',
      id: 'Aplikasi kasir yang menyimpan setiap penjualan di perangkat dulu, jadi tetap jalan tanpa internet. Begitu internet nyala, penjualan yang tertunda terkirim sendiri ke Google Sheets. Kalau gagal, dicoba lagi sampai masuk.',
    },
    changes: {
      en: [
        'The register keeps going when the internet drops',
        'Sales land in the Google Sheet you already use',
        "An item that is out of stock can't be sold by mistake",
        'Every change is recorded, so you can look it up later',
      ],
      id: [
        'Kasir tetap jalan saat internet mati',
        'Penjualan masuk ke Google Sheet yang sudah Anda pakai',
        'Barang yang stoknya habis tidak bisa terjual',
        'Setiap perubahan tercatat, jadi bisa dilihat lagi nanti',
      ],
    },
    also: {
      en: 'It also handles barcode scanners, customers and loyalty points, stock in and out, and sales reports.',
      id: 'Ada juga scanner barcode, data pelanggan dan poinnya, stok keluar masuk, dan laporan penjualan.',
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
      en: 'A working demo of a register that keeps selling when the internet drops, then sends the sales to Google Sheets when it comes back. Try it in 3 steps.',
      id: 'Demo kasir yang tetap jualan saat internet mati, lalu mengirim penjualannya ke Google Sheets begitu internet nyala. Coba dalam 3 langkah.',
    },
  },
  {
    slug: 'hrms',
    name: 'Sokara HRMS',
    headline: {
      en: 'A shift schedule that spots problems before you share it',
      id: 'Jadwal shift yang dicek dulu sebelum dibagikan',
    },
    problem: {
      en: 'The same person closes tonight and opens tomorrow morning.',
      id: 'Semalam shift tutup, besok pagi orang yang sama harus buka lagi.',
    },
    forWho: { en: 'Cafes, restaurants and clinics with shifts', id: 'Kafe, restoran, dan klinik dengan shift' },
    moment: {
      title: { en: 'Catch a bad shift before it goes out', id: 'Jadwal yang salah ketahuan sebelum dibagikan' },
      sheet: { en: 'You find out the shifts were too close after someone quits.', id: 'Shift yang terlalu mepet baru ketahuan setelah orangnya resign.' },
      app: { en: 'It checks rest time, clashes and overtime while you plan.', id: 'Istirahat, bentrok, dan lembur dicek selagi jadwalnya disusun.' },
      callout: { en: 'Closing on Monday, then opening on Tuesday. The app flags it: under 7 hours of rest.', id: 'Senin shift tutup, Selasa pagi sudah masuk lagi. Aplikasi menandainya: istirahat kurang dari 7 jam.' },
      tab: { en: 'Bad shifts', id: 'Jadwal salah' },
    },
    speaks: 'id',
    situation: {
      en: 'A coffee chain with a few branches plans shifts in a shared spreadsheet. One person gets a closing shift, then an opening shift the next morning. Nobody notices until they quit.',
      id: 'Kedai kopi dengan beberapa cabang menyusun shift di satu file Excel. Ada yang kebagian shift tutup, lalu besok paginya shift buka. Tidak ada yang sadar sampai orangnya resign.',
    },
    what: {
      en: 'An app for shifts and attendance that checks the schedule before you share it. It marks people who are unavailable, shifts with too little rest, places with too few staff, and overtime. One button can sort out the schedule for you.',
      id: 'Aplikasi jadwal dan absensi yang memeriksa jadwal sebelum dibagikan. Yang ditandai: orang yang berhalangan, istirahat yang terlalu pendek, bagian yang kekurangan orang, dan lembur. Satu tombol bisa merapikan jadwalnya.',
    },
    changes: {
      en: [
        'Too little rest or too few staff shows up before the week starts',
        'Staff can swap shifts or take an open one in the app',
        'Attendance, overtime and pay sit in the same app as the schedule',
        'Payroll gives you a bank transfer file, ready to upload',
      ],
      id: [
        'Shift yang terlalu mepet atau kurang orang ketahuan sebelum jadwalnya jalan',
        'Karyawan bisa tukar shift atau mengambil shift kosong di aplikasi',
        'Absensi, lembur, dan gaji ada di aplikasi yang sama dengan jadwal',
        'Saat gajian, file transfer untuk bank sudah siap diunggah',
      ],
    },
    note: {
      en: 'Pay and overtime in this demo follow Indonesian rules. The rules can be changed for another country.',
      id: 'Perhitungan gaji dan lembur di demo ini mengikuti aturan Indonesia.',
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
      en: 'A working demo of a shift and attendance app that marks clashes, short rest and missing staff before the schedule goes out. Try it in 3 steps.',
      id: 'Demo aplikasi jadwal shift dan absensi yang menandai bentrok, kurang istirahat, dan kurang orang sebelum jadwal dibagikan. Coba dalam 3 langkah.',
    },
  },
  {
    slug: 'sanctuary',
    name: 'Sokara Sanctuary',
    headline: {
      en: "A booking app that won't put two clients in one slot",
      id: 'Aplikasi booking yang menolak jadwal bentrok',
    },
    problem: {
      en: "Two clients arrive at once, and there's only one therapist.",
      id: 'Dua tamu datang di jam yang sama, padahal terapisnya satu.',
    },
    forWho: { en: 'Spas, salons and clinics', id: 'Spa, salon, dan klinik' },
    moment: {
      title: { en: 'Stop booking two clients into one slot', id: 'Tidak ada lagi dua tamu di jam yang sama' },
      sheet: { en: 'The therapist looks free, but the room turns out to be taken.', id: 'Terapisnya kelihatan kosong, ternyata ruangannya sudah terpakai.' },
      app: { en: 'It checks the therapist, the room and the cleaning time before it takes a booking.', id: 'Terapis, ruangan, dan waktu bersih-bersih dicek dulu, baru booking diterima.' },
      callout: { en: '3 pm is already taken. The app offers 4 pm instead.', id: 'Jam 3 sore sudah terisi. Aplikasi menawarkan jam 4.' },
      tab: { en: 'Double booking', id: 'Booking bentrok' },
    },
    speaks: 'en',
    situation: {
      en: "A spa takes bookings by message and writes them in a spreadsheet. The sheet shows the therapist is free. It doesn't show that the only facial machine is taken, or that the room needs 15 minutes to be cleaned.",
      id: 'Spa menerima booking lewat chat, lalu mencatatnya di Excel. Di situ terapisnya kelihatan kosong. Yang tidak kelihatan: alat facial satu-satunya sudah dipakai, dan ruangannya butuh 15 menit untuk dibersihkan.',
    },
    what: {
      en: "A booking app that checks everything before it says yes: the therapist's hours, the room, the equipment, and the time to prepare and clean. If the slot clashes, it suggests other times that work.",
      id: 'Aplikasi booking yang memeriksa semuanya sebelum menerima: jam kerja terapis, ruangan, alat, serta waktu untuk persiapan dan bersih-bersih. Kalau bentrok, tamunya ditawari jam lain yang bisa.',
    },
    changes: {
      en: [
        "Two clients can't end up with the same therapist, room or machine",
        'A cancelled slot is offered to the waitlist by itself, first come first served',
        'You see where bookings pile up and whether the work is shared fairly',
      ],
      id: [
        'Satu terapis, ruangan, atau alat tidak bisa dipesan dua tamu sekaligus',
        'Jadwal yang batal langsung ditawarkan ke daftar tunggu, siapa cepat dia dapat',
        'Anda bisa lihat di mana booking menumpuk dan apakah kerja karyawan terbagi adil',
      ],
    },
    also: {
      en: "It has four parts: the spa's front page, booking for visitors, the staff schedule, and a dashboard for the owner.",
      id: 'Ada empat bagian: halaman depan, booking untuk pengunjung, jadwal karyawan, dan dashboard untuk pemilik.',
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
      en: 'A working demo of a spa booking app that checks the therapist, room, equipment and cleaning time before it takes a booking. Try it in 3 steps.',
      id: 'Demo aplikasi booking spa yang memeriksa terapis, ruangan, alat, dan waktu bersih-bersih sebelum menerima booking. Coba dalam 3 langkah.',
    },
  },
] as const;

export const DEMO_SLUGS = DEMOS.map((d) => d.slug);

export function getDemo(slug: string): Demo | undefined {
  return DEMOS.find((d) => d.slug === slug);
}
