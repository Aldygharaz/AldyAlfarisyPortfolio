# DESIGN.md, LVL1000AI

Design Read: situs portofolio sekaligus penawaran jasa, untuk pemilik usaha kecil yang bisnisnya masih jalan di spreadsheet, dengan bahasa visual spreadsheet itu sendiri.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Ide
Satu sheet berubah jadi satu sistem. Objeknya satu: dinding 1.920 sel. Orangnya selalu foto asli, tidak pernah sel.

1. **Hero.** Foto asli Aldy (green screen diganti biru merek) dan satu kalimat polos. Dinding belum tampak.
2. **Tiga kalimat.** Sheet berantakan, sheet rapi, lalu tiap sel berbalik jadi Sokara POS EVO.
3. **Demo.** Tiga demo utama, satu per layar. Layar demo datang sebagai satu bidang utuh yang sedikit miring, lalu mendarat rata tepat di tempat tangkapan layar dan berganti jadi gambar HTML biasa. Sesudah itu diam. Empat demo lain berupa tabel tanpa 3D.
4. **Cara kerja.** Contoh sheet, lembar spesifikasi, aplikasi yang sedang disusun, aplikasi jadi.
5. **About.** Foto wajah biasa. Dinding mengecil di tempatnya.
6. **Kontak.** Semua sel menjadi satu baris, lalu masuk ke satu sel: alamat email.

## Cara demo dijelaskan
Ukurannya: dalam 5 detik, orang yang belum tahu apa-apa bisa menjawab ini untuk siapa, apa gunanya, dan klik ke mana.
- Urutan baca selalu sama: hasil (judul terbesar), untuk siapa, bukti di layar, satu tombol. Nama produk hanya keterangan kecil.
- Gambar selalu datar dan berisi satu momen saat masalahnya beres, bukan dashboard. Satu kotak sorotan, satu kalimat di bawahnya.
- Tombolnya satu, menuju tiga langkah dengan nama tombol asli di demo beserta artinya.
- Label yang diterjemahkan selalu diberi keterangan di bawah gambar.
- Demo yang rusak tidak ditautkan. Halamannya bilang apa adanya.

## Teks dan dinding
Teks tidak pernah berbagi tempat dengan sel.
- Layar lebar: teks dan dinding bersebelahan. Dinding baru menyeberang saat tidak ada teks di jalurnya.
- Layar kecil: teks duduk di bidang warna rata (`.band`) yang bergulir di atas dinding.
- Tiga kalimat pembuka memakai blok `--ink` solid dengan garis putih, dan sel di sekitarnya dikosongkan.
- Dijaga `tests/e2e/contrast.spec.ts`: 61 titik gulir, dipotret, dihitung per piksel.

## Keputusan dan alasannya
| Keputusan | Alasan satu baris |
|---|---|
| Biru `#1141E4` sebagai bidang penuh | Biru sudah dipilih Bos sebagai warna merek. Bidang datar membuatnya milik sendiri, bukan sekadar aksen di atas hitam. |
| Dasar putih | Sheet itu putih. Pembacanya pemilik usaha, bukan pengguna terminal. Karena itu temanya tetap, tanpa mode gelap. |
| Kuning `#FFD84A`, hanya untuk sel bermasalah dan seleksi teks | Di spreadsheet, kuning berarti "ada yang harus dicek". Satu aksen, satu arti. |
| Archivo, satu keluarga untuk semua teks | Sumbu lebarnya (62 sampai 125) dipakai bercerita: "level 1" sempit seperti sel yang kepenuhan, "level 1000" lebar. |
| Tanpa monospace | Spreadsheet memakai huruf proporsional. Monospace di sini cuma kostum "tech". |
| Sudut siku | Sel tidak membulat. |
| Sel terpilih (garis biru dan gagang kotak di pojok kanan bawah) untuk hover, fokus, level di header, dan alamat email | Motif identitas: gestur yang dikenal semua orang yang pernah memakai spreadsheet. |
| Tanpa bayangan, blur, gradasi, glow | Kedalaman hanya ada di sel 3D. Permukaan lain datar. |
| Tab sheet di dasar layar selama tur demo | Cara pindah sheet yang sudah dikenal semua pemakai spreadsheet, sekaligus penanda posisi. Isinya masalah, bukan nama produk. |
| Tanpa angka level di header | Empat dari empat pembaca baru mengira angka itu bug atau skor permainan. Dihapus 19 Des 2026. |
| Latar berganti per bagian: biru, kepala kolom, putih, biru | Ritme. Pergantian terjadi di batas bagian, jadi warna teks tidak berubah di tengah kalimat. |
| Nomor baris 1 sampai 4 di cara kerja | Urutannya nyata, dan nomor baris adalah bagian dari sheet. |
| 3D bergerak hanya karena scroll | Geraknya menjelaskan kalimat di sebelahnya. Kalau tidak ada yang berubah, ia diam. |
| Gerak yang tenang | Sel kosong selama bergerak, teks muncul setelah sel tiba. Sel berangkat sebagai satu gelombang dari kiri ke kanan, bukan acak. Lengkungan paling tinggi 1,5. Dinding mengikuti gulir dengan lembut. Kursor hanya memiringkan sedikit, tidak menonjolkan sel. Kata error hanya di kalimat pertama. |

## Token
Sumber: `styles/tokens.css`. Salinan untuk 3D: `lib/tokens.ts`.

| Nama | Nilai | Pakai |
|---|---|---|
| `--blue` | `#1141E4` | Bidang hero, kontak, kepala studi kasus, tautan, tombol di atas putih |
| `--ink` | `#0B1437` | Teks |
| `--paper` | `#FFFFFF` | Dasar |
| `--head` | `#DDE6FF` | Warna kepala kolom: bagian cara kerja, alas tangkapan layar HP |
| `--ink-2` | `#47506E` | Teks kedua di atas putih dan `--head` |
| `--mark` | `#FFD84A` | Sel bermasalah, seleksi teks |

## Foto
Sumber: `photo/foto_formal_4x5.jpg` (green screen, tidak di-commit). `node scripts/photo.mjs` membuang latarnya dan menulis `public/photo/aldy-{800,520}.webp` (tanpa latar, untuk hero yang sudah biru) dan `aldy-face.webp` (wajah di atas biru, untuk About). Foto selalu gambar HTML biasa, dengan atau tanpa 3D. Tangan yang terulur mengarah ke tombol "Send me your spreadsheet".
