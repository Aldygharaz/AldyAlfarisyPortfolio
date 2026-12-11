// Data 7 demo (PLAN 5.4).
// Sumber teks: 4 demo utama dari "Draf 4 Studi Kasus EN.docx", 3 lainnya dari situs lama (lib/caseStudies.ts).
// Jangan menambah klaim, angka, atau fitur AI. Semua sistem disebut demo.

export type Lang = 'en' | 'id';
export type L10n = Record<Lang, string>;
export type L10nList = Record<Lang, string[]>;

export type DemoSlug = 'pos-evo' | 'accounting' | 'hrms' | 'sanctuary' | 'crm' | 'lms' | 'kavana';

export interface Demo {
  slug: DemoSlug;
  name: string;
  /** Judul studi kasus, satu kalimat masalah */
  headline: L10n;
  /** Ringkasan pendek untuk kartu */
  problem: L10n;
  forWho: L10n;
  /** "A common situation" */
  situation: L10n;
  /** "What I built" */
  what: L10n;
  /** "What changes for the owner" */
  changes: L10nList;
  also?: L10n;
  note?: L10n;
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
    forWho: { en: 'Shops, minimarkets, cafes', id: 'Toko, minimarket, kafe' },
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
        'Type or scan an item into the cart.',
        'Turn off the internet on your laptop or phone. The sale can still be paid.',
        'Click the finish button to print the receipt.',
      ],
      id: [
        'Ketik atau scan nama barang ke keranjang.',
        'Matikan internet di laptop atau HP Anda. Transaksi tetap bisa dibayar.',
        'Klik tombol selesai untuk mencetak struk.',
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
    slug: 'accounting',
    name: 'Sokara Accounting',
    headline: {
      en: 'When the cashier, the warehouse and the accountant all have different numbers',
      id: 'Saat angka kasir, gudang, dan akuntan tidak ada yang sama',
    },
    problem: {
      en: 'Sales, stock and the books live in separate sheets that never match.',
      id: 'Penjualan, stok, dan pembukuan ada di sheet terpisah yang tidak pernah cocok.',
    },
    forWho: { en: 'Distributors and wholesalers', id: 'Distributor dan grosir' },
    situation: {
      en: 'A small distributor keeps sales, stock and the books in separate spreadsheets. At month end the numbers never match, and nobody knows which one is right.',
      id: 'Sebuah distributor kecil mencatat penjualan, stok, dan pembukuan di spreadsheet terpisah. Di akhir bulan angkanya tidak pernah cocok, dan tidak ada yang tahu mana yang benar.',
    },
    what: {
      en: 'A double-entry bookkeeping app where every sale, purchase and stock movement posts to the same ledger. Entries that do not balance cannot be saved.',
      id: 'Aplikasi pembukuan double-entry di mana setiap penjualan, pembelian, dan pergerakan stok masuk ke buku besar yang sama. Catatan yang tidak seimbang tidak bisa disimpan.',
    },
    changes: {
      en: [
        'One set of numbers for sales, stock and the books',
        'Exact money math, with no rounding drift',
        'Cost of goods calculated automatically with weighted average costing',
        'Each ledger entry is chained with a hash, so a quiet edit after the fact is detectable',
        'A step-by-step period closing wizard, plus profit and loss, balance sheet and cash flow reports',
      ],
      id: [
        'Satu set angka untuk penjualan, stok, dan pembukuan',
        'Hitungan uang yang presisi, tanpa selisih pembulatan',
        'Harga pokok dihitung otomatis dengan metode rata-rata tertimbang',
        'Setiap catatan buku besar dirantai dengan hash, jadi perubahan diam-diam bisa ketahuan',
        'Panduan tutup buku langkah demi langkah, plus laporan laba rugi, neraca, dan arus kas',
      ],
    },
    also: {
      en: 'Also included: receivables and payables aging, bank reconciliation, fixed assets and depreciation, multi-currency, admin and staff roles.',
      id: 'Juga ada: umur piutang dan utang, rekonsiliasi bank, aset tetap dan penyusutan, multi mata uang, peran admin dan staf.',
    },
    note: {
      en: 'The tax module in this demo follows Indonesian rules. The calculation engine is separate from the screens, so the rules can be swapped.',
      id: 'Modul pajak di demo ini mengikuti aturan Indonesia. Mesin hitungnya terpisah dari tampilan, jadi aturannya bisa diganti.',
    },
    tryIt: {
      en: [
        'Open the General Journal menu and create a new transaction.',
        'Enter debit and credit amounts that do not match to see how it stops you.',
        'Open the Profit and Loss report to see the numbers update right away.',
      ],
      id: [
        'Buka menu Jurnal Umum dan buat transaksi baru.',
        'Masukkan debit dan kredit yang tidak seimbang untuk melihat pencegahannya.',
        'Buka laporan Laba Rugi untuk melihat angkanya langsung berubah.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'Decimal.js', 'SHA-256 hash chaining', 'Vitest'],
    url: 'https://sokaraaccountingdemo.netlify.app/',
    poster: '/demos/accounting/poster.webp',
    poster800: '/demos/accounting/poster-800.webp',
    phone: '/demos/accounting/phone.webp',
    building3d: 'bld_accounting',
    metaDescription: {
      en: 'A demo double-entry bookkeeping app where sales, purchases and stock post to one ledger and unbalanced entries cannot be saved.',
      id: 'Demo aplikasi pembukuan double-entry: penjualan, pembelian, dan stok masuk ke satu buku besar, dan catatan tidak seimbang ditolak.',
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
    forWho: { en: 'Cafes, restaurants, clinics with shifts', id: 'Kafe, restoran, klinik dengan shift' },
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
        'Open the Shift Roster tab and move an employee to another shift.',
        "Watch for the warning when someone's hours go past a healthy limit.",
        'Open the Payroll tab to see payslips calculated automatically.',
      ],
      id: [
        'Buka tab Roster Shift dan geser shift seorang karyawan.',
        'Perhatikan peringatan saat jam kerja seseorang melewati batas sehat.',
        'Buka tab Penggajian untuk melihat slip gaji yang dihitung otomatis.',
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
    forWho: { en: 'Spas, salons, clinics', id: 'Spa, salon, klinik' },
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
        'Pick an available therapist slot on the calendar.',
        "Try booking the same time in a room that's already taken to see the clash prevented.",
        'See the booking confirmation and the suggested alternative times.',
      ],
      id: [
        'Pilih jadwal terapis yang tersedia di kalender.',
        'Coba booking di jam yang sama untuk ruangan yang sudah terisi, lalu lihat bentroknya dicegah.',
        'Lihat konfirmasi booking dan saran jam alternatifnya.',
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
  {
    slug: 'crm',
    name: 'Sokara CRM',
    headline: {
      en: 'Tidy customer records and sales follow-ups',
      id: 'Data pelanggan dan tindak lanjut penjualan yang rapi',
    },
    problem: {
      en: 'The sales data goes stale because updating it is tedious.',
      id: 'Data penjualan basi karena memperbaruinya merepotkan.',
    },
    forWho: { en: 'Sales teams', id: 'Tim penjualan' },
    situation: {
      en: "Your sales team avoids updating the data because they have to type large amounts one by one. The data goes stale, and you can't tell which deals are actually close to closing.",
      id: 'Tim penjualan enggan memperbarui data karena harus mengetik nominal besar satu per satu. Lama-lama data basi, dan Anda tidak tahu kesepakatan mana yang sebenarnya hampir selesai.',
    },
    what: {
      en: 'A board of cards you drag from stage to stage. Amounts are filled in with quick buttons, with follow-up actions right there.',
      id: 'Papan kartu yang tinggal digeser dari tahap ke tahap. Nominal diisi dengan tombol cepat, dan aksi tindak lanjut ada di tempat yang sama.',
    },
    changes: {
      en: [
        'Your sales team is more willing to keep the data up to date',
        'You can see which deals are in progress',
        'The full customer history sits on one screen',
      ],
      id: [
        'Tim penjualan lebih mau memperbarui data',
        'Anda bisa melihat kesepakatan mana yang sedang berjalan',
        'Riwayat lengkap pelanggan ada di satu layar',
      ],
    },
    tryIt: {
      en: [
        'Drag a prospect card from the "Proposal" column to "Negotiation".',
        'Open the prospect details and use the quick buttons to raise the deal value.',
        'Watch the total at the top of the column update right away.',
      ],
      id: [
        'Geser kartu calon klien dari kolom "Penawaran" ke "Negosiasi".',
        'Buka detail prospek dan pakai tombol cepat untuk menambah nilai kesepakatan.',
        'Lihat total di atas kolom langsung berubah.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'Tailwind CSS', 'Kanban board'],
    url: 'https://crm.aldyalfarisy.my.id/',
    poster: '/demos/crm/poster.webp',
    poster800: '/demos/crm/poster-800.webp',
    phone: '/demos/crm/phone.webp',
    building3d: 'bld_crm',
    metaDescription: {
      en: 'A demo customer tracker for sales teams: drag cards between stages and fill in amounts with quick buttons.',
      id: 'Demo catatan pelanggan untuk tim sales: geser kartu antar tahap dan isi nominal dengan tombol cepat.',
    },
  },
  {
    slug: 'lms',
    name: 'Sokara LMS',
    headline: {
      en: 'Online classes where exam answers stay safe when the connection drops',
      id: 'Kelas online dengan jawaban ujian yang aman saat koneksi putus',
    },
    problem: {
      en: 'A student loses every answer when the connection drops mid exam.',
      id: 'Jawaban siswa hilang semua saat koneksi putus di tengah ujian.',
    },
    forWho: { en: 'Schools and course centers', id: 'Sekolah dan tempat kursus' },
    situation: {
      en: "During an online exam or quiz, a student's connection drops halfway and every answer is gone. Students panic, and teachers scramble to redo the exam.",
      id: 'Saat ujian atau kuis online, koneksi siswa putus di tengah jalan dan semua jawaban hilang. Siswa panik, guru kerepotan mengulang ujian.',
    },
    what: {
      en: "A class platform that saves exam answers on the student's device. If the internet drops, students can keep going to the end, and the answers send themselves once they're back online.",
      id: 'Platform kelas yang menyimpan jawaban ujian di perangkat siswa. Kalau internet putus, siswa tetap bisa melanjutkan sampai selesai, dan jawabannya terkirim sendiri saat tersambung lagi.',
    },
    changes: {
      en: [
        "Exam answers aren't lost when the connection drops",
        'Four separate roles: admin, teacher, student and parent',
        'Exams run in an orderly way, without connection drama',
      ],
      id: [
        'Jawaban ujian tidak hilang saat koneksi putus',
        'Empat peran terpisah: admin, guru, siswa, dan orang tua',
        'Ujian berjalan tertib tanpa drama koneksi putus',
      ],
    },
    tryIt: {
      en: [
        'Open one of the available course lessons.',
        'Start the quiz and choose your answers.',
        'Look for the auto-save indicator keeping your answers safe.',
      ],
      id: [
        'Buka salah satu materi kursus yang tersedia.',
        'Mulai kuis dan pilih jawaban Anda.',
        'Lihat indikator simpan otomatis yang mengamankan jawaban.',
      ],
    },
    builtWith: ['React', 'TypeScript', 'PWA', 'IndexedDB', 'Tailwind CSS'],
    url: 'https://lms.aldyalfarisy.my.id/',
    poster: '/demos/lms/poster.webp',
    poster800: '/demos/lms/poster-800.webp',
    phone: '/demos/lms/phone.webp',
    building3d: 'bld_lms',
    metaDescription: {
      en: "A demo online class platform that saves exam answers on the student's device, so they survive a dropped connection.",
      id: 'Demo kelas online yang menyimpan jawaban ujian di perangkat siswa, jadi tetap aman saat koneksi putus.',
    },
  },
  {
    slug: 'kavana',
    name: 'KAVANA',
    headline: {
      en: 'An online store you can try all the way to delivery',
      id: 'Toko online yang bisa dicoba sampai pesanan dikirim',
    },
    problem: {
      en: 'Most sample stores stop at the product page.',
      id: 'Kebanyakan contoh toko online berhenti di halaman produk.',
    },
    forWho: { en: 'Brands selling online', id: 'Brand yang jualan online' },
    situation: {
      en: "Many sample online stores stop at the product page. You can pick items, but paying and shipping are missing, so it's hard to picture what running a real online store feels like.",
      id: 'Banyak contoh toko online cuma berhenti di etalase. Barang bisa dipilih, tapi bayar dan kirimnya tidak lengkap, jadi susah membayangkan rasanya menjalankan toko online sungguhan.',
    },
    what: {
      en: 'An online store you can try from start to finish: create an account, use a promo code, pay (simulated), read the confirmation email, and see the order shipped with a tracking number.',
      id: 'Toko online yang bisa dicoba dari awal sampai akhir: daftar akun, pakai kode promo, bayar (simulasi), baca email konfirmasi, sampai pesanan dikirim lengkap dengan nomor resi.',
    },
    changes: {
      en: [
        'You can feel how an online store runs before you decide to build one',
        'Promo codes are calculated the same way on every screen',
        'Item prices are saved with each order, so later price changes do not rewrite old reports',
      ],
      id: [
        'Anda bisa merasakan jalannya toko online sebelum memutuskan membangun',
        'Kode promo dihitung dengan cara yang sama di setiap layar',
        'Harga barang disimpan bersama pesanan, jadi perubahan harga tidak merusak laporan lama',
      ],
    },
    tryIt: {
      en: [
        'Pick a product and add it to the cart.',
        'Use promo code KAVANA10 or GRATISONGKIR on the payment page.',
        'Choose a simulated payment method to finish the order.',
      ],
      id: [
        'Pilih produk dan masukkan ke keranjang.',
        'Pakai kode promo KAVANA10 atau GRATISONGKIR di halaman pembayaran.',
        'Pilih metode pembayaran simulasi untuk menyelesaikan pesanan.',
      ],
    },
    builtWith: ['Next.js', 'TypeScript', 'Prisma', 'SQLite', 'Tailwind CSS'],
    url: 'https://kavana.aldyalfarisy.my.id/',
    poster: '/demos/kavana/poster.webp',
    poster800: '/demos/kavana/poster-800.webp',
    phone: '/demos/kavana/phone.webp',
    building3d: 'bld_kavana',
    metaDescription: {
      en: 'A demo online store you can try end to end: sign up, promo code, simulated payment and a tracking number.',
      id: 'Demo toko online yang bisa dicoba dari awal: daftar, kode promo, pembayaran simulasi, sampai nomor resi.',
    },
  },
] as const;

export const DEMO_SLUGS = DEMOS.map((d) => d.slug);

export function getDemo(slug: string): Demo | undefined {
  return DEMOS.find((d) => d.slug === slug);
}
