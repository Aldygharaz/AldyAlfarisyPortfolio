# LVL1000AI Web

Situs portofolio LVL1000AI (Aldy Alfarisy). Tidak lagi memakai label "Applied AI": demo belum punya AI. Rencana lengkap: `docs/PLAN.md`. Kerjakan **satu fase, satu laporan**.

## Aturan yang tidak boleh dilanggar (PLAN 2)
1. Tanpa harga di mana pun.
2. Tanpa angka karangan, testimoni, logo klien, atau klien karangan. Tiga sistem (POS EVO, HRMS, Sanctuary) selalu disebut **working demo**, tujuh desain di `content/prototypes.ts` disebut **design prototype**. Harga dan kutipan contoh di dalam `public/prototypes/` adalah isi prototype dan boleh tetap ada (keputusan Bos 21 Des 2026); halaman situs sendiri tetap tanpa harga dan testimoni.
3. Proyek terlarang tidak tampil: Sokara FORGE, ScriptSkin MLBB, patch TikTok LIVE Studio, ePlus AI Toolkit / googleAI, Ytplayer, optimizer emulator.
4. Tanpa em dash dan en dash. Tanpa frasa generik AI (seamless, unlock, empower, revolutionize, game-changer, "not just X but Y").
5. Isi tidak bergantung pada 3D. WebGL mati atau `prefers-reduced-motion` = semua isi dan tombol tetap ada.
6. Scroll asli tidak dibajak di HP. Lenis hanya untuk `(pointer: fine)`.
7. Tanpa suara otomatis, popup, atau chatbot.
8. Nama dan URL demo tetap seperti di `content/demos.ts`.
9. Studi kasus tidak boleh mengklaim demo sudah punya fitur AI (belum ada).

## Anggaran performa (PLAN 8)
HP: Performance ≥ 85 (Fase 1 tanpa 3D: ≥ 95), LCP < 2,5 s dengan elemen LCP = H1 atau gambar toko di hero, CLS < 0,05, JS awal < 150 KB gzip, chunk 3D < 350 KB gzip.
Desktop: Performance ≥ 95, LCP < 1,5 s. Accessibility ≥ 98, SEO 100 di keduanya.

## Perintah
- `npm run build`: static export ke `out/`, lalu `scripts/postbuild.mjs` (salinan payload prefetch Next 16.5) dan `scripts/check-copy.mjs` (aturan teks).
- `npm test`: Playwright (desktop 1440 dan HP 390), termasuk axe. Butuh `out/` terbaru.
- Screenshot laporan: `MSYS_NO_PATHCONV=1 node scripts/shot.cjs <prefix> / /work/hrms` (server `npx serve out -l 4173` harus jalan). `FULL=0` untuk viewport saja, `W=768,1024` untuk lebar tambahan. Cerita 3D: `node scripts/scenes.cjs <prefix> [1440,390] [0,1,2.5]`. FPS: `node scripts/fps.cjs`.
- Headless Chrome paling banyak setengah CPU: Playwright 4 worker dengan prioritas rendah (`playwright.config.ts`), skrip memanggil `scripts/low-priority.cjs`. Jangan jalankan Lighthouse dan Playwright bersamaan.
- Lighthouse ringkas: `MSYS_NO_PATHCONV=1 node scripts/lh.cjs "/?3d"` (`REAL=1` throttling sungguhan, `PRESET=desktop`, `TASKS=1`).
- Lighthouse: `CHROME_PATH=<chromium playwright> npx lighthouse@12 http://localhost:4173/ --chrome-flags=--headless=new`.

## Demo
- `node scripts/check-demos.cjs [slug]`: menjalankan langkah "Try it" di demo live. Jalankan sebelum mengirim tautan ke klien. Langkahnya di `scripts/demo-flows.cjs`, dan harus sama dengan `tryIt` di `content/demos.ts`.
- `node scripts/demo-shots.cjs [slug]`: memotret ulang momen penting tiga demo utama dari demo live. Menulis `public/demos/*/moment-*.webp` dan `content/shots.json` (posisi sorotan). Label EN untuk HRMS dan POS diterjemahkan di skrip ini.
- `node scripts/prototypes.mjs [folder DesignFigcraft]`: menyalin 7 design prototype ke `public/prototypes/<slug>/` (file asli tidak disentuh), menyisipkan bilah "Design prototype ... Back to portfolio". Jalankan lagi setelah desain di DesignFigcraft berubah, lalu `node scripts/proto-shots.cjs [slug]`: memotret layar desktop dan HP tiap prototype (`poster.webp`, `poster-480.webp`, `phone.webp`; momennya di `MOMENT`) dan mengecilkan poster demo untuk dinding hasil. `check-copy` melewati `out/prototypes/`.
- `down: true` di `content/demos.ts` menyembunyikan langkah dan tombol demo yang rusak. Hapus setelah `check-demos` bilang OK.

## Desain (antislop)
- Arah visual: `DESIGN.md`. Baca dulu sebelum mengubah UI, teks, atau scene. `DESIGN.md` mengalahkan PLAN 4 dan 6 (orbit, kota, dan tema gelap sudah tidak dipakai).
- Filter: skill di `.claude/skills/antislop*` (dari github.com/miqdadbadjuber/anti-slop, v4.1.0, MIT). Audit disimpan di `anti-slop/`.
- Tidak ada: gradasi, glow, blur, bayangan, sudut membulat (kecuali navbar kapsul, keputusan Bos 19 Des 2026, dan tombol WhatsApp melayang, 22 Des 2026), monospace, label kapital di atas judul, panah di tombol.

## Tulisan (keputusan Bos 25 Des 2026)
- Suaranya: Aldy ngobrol dengan pemilik toko. Kalimat pendek, kata sehari-hari, masalah dulu lalu hasilnya, dan satu ajakan (chat WhatsApp, lalu telepon gratis 30 menit).
- ID: "Excel" (bukan spreadsheet), "error" (bukan bug), "Anda". EN: "register" (bukan cashier atau till), "spreadsheet". Tidak ada "scope", "roster", "audit log", atau nama tools di beranda.
- EN ditulis ulang, tidak diterjemahkan kata per kata. Jumlah kata beranda jangan melebihi sekarang (EN sekitar 1.050, ID sekitar 925).
- `moment.sheet` dan `moment.app` di `content/demos.ts` = "Di Excel" dan "Di aplikasi". `problem` tampil di tiga ruangan, `headline` hanya untuk judul di hasil pencarian.
- Label "Design prototype" di galeri cukup sekali di kalimat pembukanya; di dinding hasil tetap ada di setiap karya.
- Judul hero dua baris (`\n` di teksnya): pertanyaan, lalu jawaban. Kalimat di bawahnya menyebut hasil untuk pembaca.

## Catatan teknis
- Satu sumber: teks di `content/en.ts` dan `content/id.ts` (About, tanya jawab, dan 404 di `content/about.ts`, `ask.ts`, `not-found.ts`), demo di `content/demos.ts`, fakta di `content/site.ts`, token warna di `styles/tokens.css`, rute EN/ID di `lib/i18n.ts`.
- Scene 3D (`components/story/`): `states.ts` = isi tiap keadaan per sel, `timeline.ts` = urutan, tempat, dan arah kamera per pemberhentian, `shaders.ts` = perpindahan di GPU, `sheet-scene.ts` = mesin. Satu kanvas dari dinding hasil sampai kontak; hero dengan tiga ruangan dan How I work punya kanvasnya masing-masing.
- Pemberhentian = elemen dengan `data-stop` di DOM. Kuncinya harus ada di `STOPS` (`timeline.ts`). Posisi dibaca dari `data-text`, jadi mengubah tinggi bagian tidak merusak urutan. Titik gulirnya ditulis ke `data-stops` di `.journey` untuk skrip dan tes.
- Menambah keadaan: tambah entri di `DEFS` (`states.ts`). Teks tidak boleh berbagi tempat dengan sel; jalankan `npx playwright test contrast`.
- Demo utama: dinding mendarat di `[data-screen]` (`components/ui/Moment.tsx`), lalu scene memasang `data-landed` dan gambar HTML-nya tampil. Tanpa 3D, gambar, sorotan, dan kalimatnya langsung ada.
- Tanya jawab (`content/ask.ts`, `components/sections/Ask.tsx`) berisi kebijakan nyata Bos soal harga, waktu, dan perawatan. Jangan mengubah janjinya tanpa keputusan Bos.
- Dinding hasil (`components/sections/Showcase.tsx`) datang setelah tiga ruangan; yang pertama di `ORDER` tampil paling besar. Pemberhentian pertama scene sel (`start`) adalah akhir cerita POS. Karya baru harus masuk `ORDER` di file itu.
- HTML beranda (brotli, dengan header) harus di bawah sekitar 14,6 KB, yaitu satu kiriman pertama jaringan. Lewat sedikit saja, LCP di HP naik 0,2 s. Ukur: `curl -s -o /dev/null -w "%{size_download}+%{size_header}" -H "Accept-Encoding: br" localhost:4173`.
- JavaScript khusus beranda juga punya batas: di atas sekitar 9,5 KB terkompres, LCP di HP naik 0,15 s (diukur 22 Des 2026). Jadi komponen klien menerima teks satu bahasa lewat prop, bukan mengimpor kamus dua bahasa; komponen klien yang isinya tetap memakai `'use no memo'`; berkas kecil digabung lewat `minChunkSize` di `next.config.ts`. Halaman 404 ikut terkirim di data setiap halaman, jadi markup-nya dibuat ringkas (`.lost`) dan tetap komponen server.
- Di HP, gambar toko di hero (`HeroShop.tsx`) bisa lebih luas dari judul, jadi dialah LCP-nya. Karena itu gambarnya ada langsung di HTML dan tanpa animasi muncul. Di PC masalah ini tersembunyi karena 3D datang cepat: ukur juga dengan 3D ditahan (`BLOCK='*/shop/*' node scripts/lh.cjs "/?3d"`) setiap kali judul atau teks hero berubah.
- LCP di HP peka terhadap ukuran HTML beranda dan apa pun yang dimuat sebelum judul tercatat. Yang berat menunggu lewat `lib/after-title.ts`; daftar panjang dijadikan komponen klien (`ProtoList`, `ShowWall`, `ShopRooms`) supaya tidak dikirim dua kali.
- Scene berhenti menggambar kalau tidak ada gulir atau kursor.
- 3D baru disiapkan setelah font siap dan LCP tercatat (`SheetCanvas.tsx`), supaya elemen LCP tetap H1.
- `want-3d` dipasang skrip di `app/layout.tsx` sebelum paint, `has-3d` setelah frame pertama. Tanpa `want-3d`, gambar diam di `public/story/` yang tampil. `?3d` memaksa 3D, `?no3d` mematikannya.
- Mengubah scene, sosok, atau judul: build, `node scripts/stills.cjs` (memotret ulang `public/story` dan `public/og`), lalu build lagi.
- Foto Aldy: `node scripts/photo.mjs` (dari `photo/`, tidak di-commit) menulis `public/photo/*.webp`, hanya dipakai di About. `content/portrait-cells.json` tinggal dipakai untuk ukuran grid sel (48 x 40). Kotak level di header sudah dihapus.
- Root layout tunggal (`<html lang="en">`); `scripts/postbuild.mjs` menulis `lang="id"` ke HTML halaman `/id`, `HtmlLang` menggantinya saat pindah bahasa tanpa muat ulang, dan `Shell` memberi atribut `lang` per halaman.
- Font: Archivo variabel (lebar dan tebal) lewat `next/font/local`.
- Ikon: `components/ui/Icon.tsx`, gambarnya di `public/icons.svg`. Menambah ikon: tulis namanya di `scripts/icons.mjs` dan `content/icons.ts`, jalankan `node scripts/icons.mjs`, dan catat alasannya di DESIGN.md. Karya baru wajib ada di `WORK_ICON` (`content/icons.ts`). Gambarnya baru diminta setelah judul tercatat (LCP).
- Proof "[N] automated checks" diisi lewat `SITE.automatedChecks` setelah Fase 5. Selama `null`, barisnya tidak tampil.
- Toko (`components/story/shop-scene.ts`): Papan "Step inside" (`[data-door]`) ditempel ke tepi lantai tiap ruangan oleh `hang()`; tombol pindah (`[data-room]`) hanya tampil di dalam ruangan. satu kanvas (`.walk`) menempel di belakang `#hero` dan `#levelup`. `open` 0 sampai 1 = gulir dari hero ke `#levelup`; urutan dindingnya di `SHELL`, pandangannya di `hero` dan `inside()`. Tanpa lampu (cahaya, bayangan, dan pantulan sudah dipanggang), belasan panggilan gambar. Diunduh setelah judul tercatat, lalu `mountStory` memuat scene sel. Layar demo yang tajam baru diambil saat ruangannya dimasuki. Kalau gagal, `#levelup` diberi `.flat` dan gambar diamnya tampil. Scene sel tidak menggambar atau mengunduh gambar sampai dinding hasil hampir lewat.
- How I work (`components/story/how-scene.ts`): kanvas sendiri di `#how`, mesinnya (kamera, gulir, gambar) di `steps.ts` bersama cerita POS, diunduh saat tinggal dua layar lagi. `pose(s)` 0 sampai 3 = satu langkah per kartu; urutan benda di `DROP`, nama bagiannya (`PARTS`) harus sama urutannya dengan `Bagian()` di `scripts/shop/kerja.py`. Lantai di bawah benda terpanggang hitam, jadi benda harus mendarat selagi denah menutupinya. Alat bersama kedua scene di `baked.ts`.
- Cerita POS (`components/sections/PosStory.tsx`, `components/ui/NetSwitch.tsx`, `components/story/pos-scene.ts`): demo andalan, pertama di `#work`, satu layar. Sakelarnya mengirim peristiwa `net` (0 menyala, 1 mati, 2 menyala lagi), `tap` di scene menentukan tujuannya. Tanpa 3D, gambar `public/story/pos-1/3/4.webp` yang berganti. Urutan `PARTS` harus sama dengan `Bagian()` di `scripts/shop/internet.py`. Format model hanya muat 4 m, jadi benda di atas dinding diekspor 2 m lebih rendah (`turun` di Python, `HIGH` di TypeScript). Layar kasirnya foto demo live: `node scripts/pos-screens.cjs` (tidak membuat penjualan).
- Aset ruangan di `public/shop/` dibuat oleh `scripts/shop/`: `sh jalan.sh toko.py lihat` (foto cepat), `sh jalan.sh toko.py 2048 512` (panggang, sekitar 2 menit), `sh jalan.sh muka.py 2048 256` (dinding depan, sisi kanan, atap; huruf papan namanya dari `python merek.py`), `sh jalan.sh kerja.py 2048 256` (How I work, sekitar 5 menit), `sh jalan.sh internet.py 2048 256` (cerita POS, sekitar 4 menit), lalu `python pack.py 68`. `kit.py` = bentuk dan bahan, `toko.py` = isi ruangan, `panggang.py` = UV, panggang, ekspor. Blender 5.2.6 portabel. Hasil antara di `scripts/shop/out/`, tidak di-commit. Sesudahnya `node scripts/stills.cjs`.
- Ketajaman kanvas dibatasi `lib/pixels.ts` (3,7 juta titik), supaya layar 4K tidak menggambar dua kali lipat.
- Cek Toko Mini: `node scripts/shop-shots.cjs <folder> [/id]` (potret toko membuka dan ruangannya), `node scripts/how-shots.cjs <folder> [/id]` (potret How I work), `node scripts/smooth.cjs <port> ...` (HP dan desktop, prosesor diperlambat, total unduhan), `node scripts/smooth-4k.cjs <port> ...` (layar 4K).

## Git
- Repo privat `Aldygharaz/lvl1000ai-web`. `main` = versi yang sudah disetujui Bos. Kerjakan di branch, lalu PR. Merge dan deploy menunggu Bos.
- CI (`.github/workflows/ci.yml`): build, aturan teks, tipe, Playwright.
