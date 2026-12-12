# DESIGN.md, LVL1000AI

Design Read: situs portofolio sekaligus penawaran jasa, untuk pemilik usaha kecil yang bisnisnya masih jalan di spreadsheet, dengan bahasa visual spreadsheet itu sendiri.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Ide
Satu sheet berubah jadi satu sistem. Objeknya cuma satu dari awal sampai akhir: dinding 1.920 sel.

1. **Hero.** Sel-sel menonjol membentuk sosok Aldy.
2. **Kalimat 1.** Sel lepas dari barisnya. Ada yang kuning, ada `#REF!`.
3. **Kalimat 2.** Sel mengunci jadi sheet yang rapi.
4. **Kalimat 3.** Tiap sel berbalik. Di baliknya tampilan asli demo Sokara POS EVO.

Setelah itu 3D selesai. Bagian lain adalah halaman biasa yang cepat dan mudah dibaca.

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
