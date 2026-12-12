# DESIGN.md, LVL1000AI

Design Read: situs portofolio sekaligus penawaran jasa, untuk pemilik usaha kecil yang bisnisnya masih jalan di spreadsheet, dengan bahasa visual spreadsheet itu sendiri.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Ide
Satu sheet berubah jadi satu sistem. Objeknya cuma satu dari awal sampai akhir: dinding 1.920 sel.

1. **Hero.** Sel-sel menonjol membentuk sosok Aldy.
2. **Tiga kalimat.** Sheet berantakan, sheet rapi, lalu tiap sel berbalik jadi Sokara POS EVO.
3. **Demo.** Tiga demo utama, satu per layar. Dinding memperagakan masalahnya (dua booking berebut satu tempat, baris roster bertukar, sel padam saat internet putus), lalu mendarat rata tepat di tempat tangkapan layar dan berganti jadi gambar HTML biasa. Sesudah itu diam. Empat demo lain berupa tabel tanpa 3D.
4. **Cara kerja.** Contoh sheet, lembar spesifikasi, aplikasi yang sedang disusun, aplikasi jadi.
5. **About.** Sosok yang sama, kali ini biru di atas putih.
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
| Level di header hilang selama demo dibaca | Empat dari empat pembaca baru mengira angka itu bug atau skor permainan. Di luar demo ia tetap ada. |
| Latar berganti per bagian: biru, kepala kolom, putih, biru | Ritme. Pergantian terjadi di batas bagian, jadi warna teks tidak berubah di tengah kalimat. |
| Nomor baris 1 sampai 4 di cara kerja | Urutannya nyata, dan nomor baris adalah bagian dari sheet. |
| 3D bergerak hanya karena scroll atau kursor | Geraknya menjelaskan kalimat di sebelahnya. Kalau tidak ada yang berubah, ia diam. |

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

## Placeholder
Siluet di hero dan About memakai garis luar potongan foto Bos dari situs lama, tanpa wajahnya. Saat foto asli datang: `node scripts/portrait-cells.mjs <foto-tanpa-latar.png> --photo`, lalu `npm run build` dan `node scripts/stills.cjs`.
