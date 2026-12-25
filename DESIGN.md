# DESIGN.md, LVL1000AI

Design Read: situs portofolio sekaligus penawaran jasa, untuk pemilik usaha kecil yang bisnisnya masih jalan di spreadsheet, dengan bahasa visual spreadsheet itu sendiri.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Ide
Satu usaha kecil dibereskan. Hero, tiga ruangan, dan cara kerja memakai satu benda, toko kecil; demo, About, dan kontak memakai dinding 1.920 sel. Orangnya selalu foto asli, tidak pernah sel, dan hanya di About.

1. **Hero.** Kalimat polos di tengah, di bawahnya satu toko kecil dengan papan nama LVL1000AI, tenda biru putih, jendela, dan pintu. Selama satu layar gulir, atap dan dindingnya mengayun terbuka seperti rumah boneka, lalu dua ruangan lain merapat di sampingnya: satu-satunya gerak besar di halaman. Tanpa 3D, tokonya gambar diam (`public/story/shop.webp`). Di bawah tombol, tiga janji pendek (versi pertama 3 hari, scope tertulis, bug gratis 30 hari) diawali ikonnya. Di bawah toko, tautan kecil "Step inside", yang hilang begitu toko mulai membuka. Menggantikan folder yang meledak (terlalu ramai), pilihan Bos 25 Des 2026.
2. **Toko Mini.** Tiga ruangan kecil seperti kotak yang terbuka: meja depan, kasir, kantor. Berjajar di layar lebar, bertumpuk di HP. Tiap ruangan punya papan di tepi lantainya (nama ruangan dan "Step inside" di bidang biru), dan saat toko baru terbuka ketiganya terangkat bergantian satu kali, supaya pengunjung tahu bisa dimasuki (permintaan Bos 25 Des 2026). Tombol pindah ruangan baru tampil di dalam. Ketuk ruangan atau papannya, kamera masuk sampai ke layar demonya, dan satu kartu berisi masalah, untuk siapa, dan satu tombol. Langsung sesudah toko di hero membuka, di kanvas yang sama. Setinggi satu layar, gulirnya tidak ditahan. Tanpa 3D: tiga gambar dengan kalimat dan tombol yang sama. Dipilih Bos 25 Des 2026 menggantikan Satu Meja, yang terasa berat. Papan ruangan kasir memakai kuning dan "Start here", karena POS adalah demo andalan.
3. **Dinding hasil.** Setelah tiga ruangan, semua karya (tiga working demo, tujuh design prototype) sebagai satu dinding gambar yang miring 5 derajat (HP 2 derajat): POS EVO di tengah atas dan dua kali lebih besar, dua karya di tiap sisinya, lima di bawahnya (HP: POS selebar layar, sisanya dua kolom). Tiap gambar satu tautan, dengan nama dan labelnya. Judulnya rata, dindingnya diam, latarnya putih solid.
   **Cerita POS** (awal bagian demo, pilihan Bos 25 Des 2026). Demo andalan, satu layar tanpa gulir tambahan: judul dan tombol di kiri, ruangan kasir dan satu sakelar internet di kanan (HP: bersusun). Sakelar ditekan: tanda internet dicoret, pelanggan tetap membayar, struk keluar. Ditekan lagi: penjualan yang menunggu terbang ke sheet. Versi pertama berupa empat adegan bergulir dan dibuang karena terlalu panjang; jangan kembali ke sana. Kalimat hero tetap soal spreadsheet, supaya situs tidak terbaca sebagai pembuat kasir saja.
4. **Demo.** Tiga demo utama, satu per layar. Layar demo datang sebagai satu bidang utuh yang sedikit miring, lalu mendarat rata tepat di tempat tangkapan layar dan berganti jadi gambar HTML biasa. Sesudah itu diam. Sesudahnya tujuh design prototype (Tabwell, Tillkeep, Chatcart, RoomKeep, DoneYet, PayTally, Fundable) tanpa 3D: layar desktop dengan layar HP di pojok kanan bawahnya (garis `--ink` 2px), kolom kanan turun sedikit, masalahnya, untuk siapa, label "Design prototype". Tabwell selebar dua kolom karena paling kuat. Tiga sistem yang jalan disebut "Working demo", supaya tidak ada yang mengira prototype sudah jadi aplikasi.
5. **Cara kerja.** Satu ruangan di samping kartunya, dibangun satu tahap per langkah: duduk bareng dengan kopi dan selembar sheet, denah biru digelar, perabot turun tepat di garis denahnya, lalu kunci diserahkan dan lampunya menyala. Empat langkah: panggilan gratis, scope tertulis, versi pertama dalam 3 hari dengan update harian, lalu diuji, diamankan, dan diserahkan dengan perbaikan bug 30 hari. Tanpa 3D: satu gambar per langkah. Menggantikan kotak-kotak Excel, pilihan Bos 25 Des 2026. Tidak pernah menyebut hitungan minggu (dijaga `check-copy`).
6. **About.** Foto setengah badan dengan tangan terulur. Saat masuk layar, kisi sel putih di atasnya membuka dalam gelombang (sekali, sekitar 0,9 s), lalu garis sel terpilih muncul. Dinding mengecil di tempatnya. Isinya: cerita singkat, cara kerja dengan AI, empat janji "What you get" sebagai baris tabel bergaris 1px, fakta praktis (GMT+7, balas di hari yang sama), lalu bukti.
7. **Sebelum Anda bertanya.** Lima jawaban di bidang `--head`: harga, lama pengerjaan, sesudah selesai, data lama, aplikasi jadi. Baris tabel bergaris, pertanyaan di kiri dan jawaban di kanan, semuanya terbuka tanpa klik. Tanpa angka harga. Tepat sebelum kontak, karena hal-hal inilah yang menahan orang menghubungi.
8. **Kontak.** Semua sel menjadi satu baris, lalu masuk ke satu sel: Chat on WhatsApp. Email hanya tautan kecil.

## Cara demo dijelaskan
Ukurannya: dalam 5 detik, orang yang belum tahu apa-apa bisa menjawab ini untuk siapa, apa gunanya, dan klik ke mana.
- Urutan baca selalu sama: hasil (judul terbesar), untuk siapa, bukti di layar, masalahnya di Excel lalu hasilnya di aplikasi (dua baris pendek), satu tombol. Nama produk hanya keterangan kecil.
- Gambar selalu datar dan berisi satu momen saat masalahnya beres, bukan dashboard. Satu kotak sorotan, satu kalimat di bawahnya.
- Tombolnya satu, menuju tiga langkah dengan nama tombol asli di demo beserta artinya.
- Label yang diterjemahkan selalu diberi keterangan di bawah gambar.
- Demo yang rusak tidak ditautkan. Halamannya bilang apa adanya.

## Teks dan dinding
Teks tidak pernah berbagi tempat dengan sel.
- Layar lebar: teks dan dinding bersebelahan. Dinding baru menyeberang saat tidak ada teks di jalurnya.
- Layar kecil: teks duduk di bidang warna rata (`.band`) yang bergulir di atas dinding.
- Di Toko Mini, teks duduk di kartu putih bergaris, tidak pernah langsung di atas ruangan.
- Dijaga `tests/e2e/contrast.spec.ts`: 61 titik gulir, dipotret, dihitung per piksel.

## Keputusan dan alasannya
| Keputusan | Alasan satu baris |
|---|---|
| Palet "Langit pagi": bidang biru awan terang, biru pekat hanya untuk tombol | Bos: biru pekat terasa berat. Bidang terang dengan teks gelap terasa tenang dan mahal. Diganti 19 Des 2026. |
| Navbar kapsul melayang. Sudut membulat hanya di sini dan di tombol WhatsApp | Pilihan Bos dari referensi. Garis 1px, tanpa bayangan dan blur. Menu aktif diisi `--cell` mengikuti bagian yang dibaca (`NavSpy`). |
| Dinding hasil setelah tiga ruangan | Keputusan Bos 22 Des 2026: pengunjung harus langsung melihat contoh hasil. Digeser satu layar ke bawah 25 Des 2026, supaya toko yang membuka langsung menjadi ruangannya. Idenya dari situs lain, yang dipakai hanya susunannya; warna, sudut siku, dan gambarnya milik sendiri. |
| Ikon Lucide, garis 2,25 dengan ujung siku | Pilihan Bos 22 Des 2026. Ditebalkan dan dibuat siku supaya menyatu dengan sel dan tidak terlihat seperti template. Lihat bagian Ikon. |
| Tombol WhatsApp di kanan bawah | Keputusan Bos 22 Des 2026: pengunjung bisa langsung menghubungi dari mana saja. Kapsul putih sekeluarga dengan navbar, lingkaran hijau asli WhatsApp supaya langsung dikenali. Versi kotak siku hijau tua ditolak Bos ("jelek banget"). Layar lebar: terbuka dengan tulisannya di awal halaman, melipat saat digulir, terbuka lagi saat hover atau fokus. HP: lingkarannya saja. Tanpa balon sapaan dan tanpa denyut. Di beranda duduk di atas tab sheet. |
| Bahasa: EN dan ID berdampingan, yang aktif diisi `--head`, tanpa bendera | Bendera Indonesia di halaman Inggris terbaca sebagai "situs ini berbahasa Indonesia", dan bendera Amerika janggal untuk pembaca Inggris dan Australia. Diganti 22 Des 2026. |
| Dasar putih | Sheet itu putih. Pembacanya pemilik usaha, bukan pengguna terminal. Karena itu temanya tetap, tanpa mode gelap. |
| Kuning `#FFD84A`, hanya untuk sel bermasalah dan seleksi teks | Di spreadsheet, kuning berarti "ada yang harus dicek". Satu aksen, satu arti. |
| Archivo, satu keluarga untuk semua teks | Sumbu lebarnya (62 sampai 125) dipakai bercerita: "level 1" sempit seperti sel yang kepenuhan, "level 1000" lebar. |
| Tanpa monospace | Spreadsheet memakai huruf proporsional. Monospace di sini cuma kostum "tech". |
| Sudut siku | Sel tidak membulat. |
| Sel terpilih (garis biru dan gagang kotak di pojok kanan bawah) untuk hover, fokus, level di header, dan alamat email | Motif identitas: gestur yang dikenal semua orang yang pernah memakai spreadsheet. |
| Tanpa bayangan, blur, gradasi, glow | Kedalaman hanya ada di dalam 3D. Permukaan lain datar. |
| Kayu, kuningan, dan bayangan lembut hanya di dalam kanvas toko | Bos ingin kesan simpel mewah dan benda yang langsung dikenali orang awam. Aturan datar tetap berlaku untuk semua UI. |
| Tab sheet di dasar layar selama tur demo | Cara pindah sheet yang sudah dikenal semua pemakai spreadsheet, sekaligus penanda posisi. Isinya masalah, bukan nama produk. |
| Tanpa angka level di header | Empat dari empat pembaca baru mengira angka itu bug atau skor permainan. Dihapus 19 Des 2026. |
| Latar berganti per bagian: langit, kepala kolom, putih, langit | Ritme. Pergantian terjadi di batas bagian, jadi warna teks tidak berubah di tengah kalimat. |
| Nomor baris 1 sampai 4 di cara kerja | Urutannya nyata, dan nomor baris adalah bagian dari sheet. |
| 3D bergerak hanya karena scroll | Geraknya menjelaskan kalimat di sebelahnya. Kalau tidak ada yang berubah, ia diam. |
| Gerak yang tenang | Sel kosong selama bergerak, teks muncul setelah sel tiba. Sel berangkat sebagai satu gelombang dari kiri ke kanan, bukan acak. Lengkungan paling tinggi 1,5. Dinding mengikuti gulir dengan lembut. Kursor hanya memiringkan sedikit, tidak menonjolkan sel. Kata error hanya di kalimat pertama. |

## Token
Sumber: `styles/tokens.css`. Salinan untuk 3D: `lib/tokens.ts`.

| Nama | Nilai | Pakai |
|---|---|---|
| `--sky` | `#EAF4FF` | Bidang hero, demo, kontak, kepala studi kasus |
| `--cell` | `#3D8BFF` | Sel aksen di 3D, menu aktif |
| `--blue` | `#1F6FEB` | Tombol (teks putih, 4,6:1), tautan di atas putih |
| `--blue-deep` | `#1658C9` | Tombol saat ditekan |
| `--ink` | `#0B1F3A` | Teks |
| `--paper` | `#FFFFFF` | Dasar |
| `--head` | `#DCEBFF` | Warna kepala kolom: bagian cara kerja, alas tangkapan layar HP, fakta About |
| `--ink-2` | `#4A5874` | Teks kedua di atas putih dan `--head` |
| `--mark` | `#FFD84A` | Sel bermasalah, seleksi teks |
| `--wa`, `--wa-deep` | `#25D366`, `#1DA851` | Hanya lingkaran tombol WhatsApp melayang, dan saat ditekan. Warna merek; tulisannya memakai `--ink` di atas putih |

## Ikon
Sumber: `scripts/icons.mjs` menulis `public/icons.svg` dari Lucide (ISC) dan Bootstrap Icons untuk logo merek (MIT). Ikon hanya dipakai kalau membantu orang paham lebih cepat, dan selalu didampingi teks, kecuali sosmed di footer dan tombol WhatsApp melayang (namanya di `aria-label`).

| Tempat | Ikon dan alasannya |
|---|---|
| Karya | Nama produk belum berarti apa-apa, jadi ikonnya menunjukkan usahanya: barcode (POS EVO), kalender booking (Sanctuary), kartu karyawan (HRMS), buku utang (Tabwell), struk (Tillkeep), keranjang (Chatcart), kunci kamar (RoomKeep), baju (DoneYet), uang gaji (PayTally), bank (Fundable) |
| Label karya | Putar untuk Working demo (bisa dijalankan), pensil dan penggaris untuk Design prototype (masih gambar) |
| Janji hero | Kalender (3 hari), dokumen (tertulis), kunci pas (perbaikan) |
| WhatsApp, LinkedIn, YouTube, GitHub | Logo aslinya, bentuknya tidak diubah |
| Fakta About | Pin (lokasi), aksara (bahasa), WhatsApp, jam (balasan) |

Sengaja tanpa ikon: cara kerja (sudah bernomor), judul bagian, "What you get", menu. Tidak pernah memakai bintang, petir, robot, atau roket.

## Foto
Sumber: `photo/foto_formal_4x5.jpg` (green screen, tidak di-commit). `node scripts/photo.mjs` membuang latarnya dan menulis `public/photo/aldy-{800,520}.webp` (setengah badan tanpa latar). Dipakai hanya di About, di atas `--sky`. Foto selalu gambar HTML biasa, dengan atau tanpa 3D. Tanpa JavaScript atau dengan reduced motion, kisi sel tidak menutupi foto.
