# PLAN · Website Portofolio LVL1000AI (3D, animated, mobile)

> Dokumen ini untuk **Claude Code** yang jalan di laptop Bos. Bos Aldy yang memutuskan. Claude (di Project) yang merencanakan dan meninjau.
> Disusun 12 Desember 2026, **versi 3**: bahasa default Inggris, palet biru, Bos tampil di dalam scene, kamera 3D menyambung di desktop, aset Blender dikerjakan Claude Code, dan standar "hidup" (Bagian 6.7). Baca seluruhnya sebelum menulis satu baris kode.

---

## 0. Ringkasan dalam 5 kalimat

1. Bangun **situs portofolio baru** untuk brand **LVL1000AI · Applied AI** di repo baru. Situs lama tetap jalan sampai yang baru lolos semua gerbang.
2. Ceritanya visual dan **menyambung tanpa putus di desktop**: Bos berdiri di tengah dunia 3D dengan tech stack mengorbit di sekitarnya, menjulurkan tangan, karya-karyanya terbang keluar, lalu kamera melaju menembus spreadsheet berantakan yang tersusun jadi "kota sistem". Dari level 1 ke level 1000.
3. Semua isi penting tetap berupa **teks HTML yang langsung terbaca**. 3D adalah lapisan di atasnya, tidak pernah jadi penghalang.
4. Di HP situs tetap hidup, dengan **3D versi ringan** dan jalur cadangan untuk HP lemah atau pengguna yang mematikan animasi.
5. Target pembaca utama: **pemilik usaha kecil dan agensi di Amerika, Inggris, dan Australia**. Bahasa Inggris jadi bahasa utama, versi Indonesia tetap ada.

---

## 0b. Cara menjalankan dengan Claude Code

1. Repo proyek adalah folder `KerjaanAI\PortofolioAldylvl1000` (diputuskan 12 Des 2026). Salinan plan ada di `docs\PLAN.md`.
2. Buka terminal di folder itu, jalankan `claude`.
3. Prompt pertama: `Baca docs/PLAN.md sampai habis. Kerjakan Fase 0 saja. Setelah gerbangnya lulus, berhenti dan laporkan ke saya.`
4. Ulangi per fase: **satu fase, satu laporan**. Kirim laporan dan screenshot ke Claude di Project untuk ditinjau sebelum lanjut.
5. Claude Code memeriksa hasilnya sendiri: screenshot halaman lewat Playwright dan render pratinjau dari Blender, lalu membaca gambarnya sebelum melapor.

---

## 1. Konteks wajib dibaca

| File | Isi yang dipakai |
|---|---|
| `File Gawean\00 Mulai Dari Sini\PROFIL LENGKAP ALDY ALFARISY.md` | Siapa Bos, fakta yang boleh dipakai |
| `File Gawean\02 Foto dan Branding\Brand Kit\Branding LVL1000AI.md` | Nama, tagline, suara brand, usulan visual (Bagian 8) |
| `File Gawean\01 Kerja Aktif\Klien Dolar\Studi Kasus EN\Draf 4 Studi Kasus EN.docx` | Teks 4 studi kasus utama |
| `File Gawean\01 Kerja Aktif\Klien Dolar\Penawaran Utama Spreadsheet to System.docx` | Penawaran, alur kerja, yang tidak dijual |
| `KerjaanAI\Portfolio Aldy Alfarisy\app\src` | Situs lama: ambil teks ID, data 7 demo, poster dan video demo |

**Kalau ada yang bertentangan, Brand Kit dan Profil Lengkap yang menang.**

---

## 2. Aturan yang tidak boleh dilanggar

1. **Tanpa harga** di mana pun (keputusan Bos). Pembahasan harga lewat kontak langsung.
2. **Tanpa angka, testimoni, logo klien, atau klien karangan.** Tujuh sistem disebut **demo**, di setiap tempat.
3. **Proyek terlarang tidak boleh tampil** (daftar di Brand Kit): Sokara FORGE, ScriptSkin MLBB, patch TikTok LIVE Studio, ePlus AI Toolkit / googleAI, Ytplayer, optimizer emulator.
4. **Tanpa em dash dan en dash** di teks situs. Tanpa frasa generik AI (seamless, unlock, empower, revolutionize, game-changer, "not just X but Y").
5. **Isi tidak boleh bergantung pada 3D.** Kalau WebGL mati, gagal dimuat, atau `prefers-reduced-motion` aktif, semua isi dan tombol tetap ada dan bisa dipakai.
6. **Scroll asli tidak boleh dibajak di HP.** Smooth scroll hanya untuk desktop dengan pointer halus.
7. **Tanpa suara otomatis.** Tanpa popup, tanpa chatbot.
8. Nama demo tetap seperti sekarang (Sokara POS EVO, Sokara Accounting, dan seterusnya). Link demo tetap di subdomain `.aldyalfarisy.my.id` dan `sokaraaccountingdemo.netlify.app`.

---

## 3. Tech stack

**Langkah pertama Claude Code: cek versi terbaru dengan `npm view <paket> version`, lalu kunci versi pasti di `package.json` (tanpa `^`).** Versi di tabel ini adalah patokan per Desember 2026. Jangan pakai versi alpha atau beta kecuali tertulis "opsional".

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js 16.x** (App Router, Turbopack, React Compiler) dengan **static export** (`output: 'export'`) | Semua halaman jadi HTML statis: cepat, bagus untuk SEO, bisa di-host di Vercel seperti sekarang. Bos sudah pernah pakai Next 16 di Kavana dan CRM |
| UI | **React 19.2+**, **TypeScript 5.9+** | View Transitions bawaan React untuk perpindahan halaman |
| Styling | **Tailwind CSS v4** + CSS variables untuk token warna | Satu sumber token, mudah diganti saat warna brand diputuskan |
| 3D | **three.js** (rilis terbaru), **@react-three/fiber v9** (stabil), **@react-three/drei** (versi pasangan v9) | Jalur stabil. WebGL2 sebagai renderer utama |
| 3D opsional | `WebGPURenderer` + TSL | Hanya kalau R3F v10 sudah rilis stabil saat build. Tetap wajib ada fallback WebGL2 |
| Efek 3D | `@react-three/postprocessing` (bloom halus, tanpa efek berlebihan) | Hanya di desktop tier tinggi |
| Animasi DOM | **GSAP 3.x** + ScrollTrigger + SplitText (sekarang gratis penuh, termasuk untuk komersial) | Standar untuk animasi scroll yang rumit |
| Smooth scroll | **Lenis** (desktop saja), disinkronkan ke ScrollTrigger | Sudah dipakai di situs lama |
| Micro-interaction | **Motion** (dulu Framer Motion) untuk tombol, menu, kartu | Ringan untuk hover, tap, dan layout animasi |
| Aset 3D | **Blender** (versi yang sudah terpasang di laptop Bos, minimal 4.5; kalau pasang baru, pakai **5.2 LTS**) → `.glb`, dikompres dengan **gltf-transform** (Meshopt + tekstur KTX2 atau WebP) | Dikerjakan Claude Code lewat skrip Python, lihat 6.2 |
| i18n | Rute `/` (EN) dan `/id` (ID), teks di `content/en.ts` dan `content/id.ts` | Tanpa library berat |
| Analitik | `@vercel/analytics` | Sudah dipakai |
| Tes | **Playwright** (e2e, visual, cek di viewport HP), **@axe-core/playwright**, **Lighthouse CI** | Menggantikan Puppeteer di situs lama |

**Yang tidak dipakai:** Spline runtime (berat dan sulit dioptimasi), Vanta.js, video latar 4K, CMS.

---

## 4. Konsep visual dan cerita

> **Diganti 12 Des 2026.** Arah visual dan scene 3D sekarang mengikuti `DESIGN.md` (audit: `anti-slop/audit-001-2026-12-12.md`). Bagian 4 dan 6 di bawah disimpan sebagai riwayat. Aturan di Bagian 2 tetap berlaku.

### 4.1 Ide besar: "From level 1 to level 1000"

Di desktop, seluruh beranda adalah **satu perjalanan kamera yang menyambung**. Tidak ada potongan atau pergantian scene. Teks HTML lewat di atasnya seperti subtitle.

| Babak | Yang terlihat | Bagian halaman |
|---|---|---|
| **1. The operator** | **Bos berdiri** di kanan tengah layar (rekaman asli, latar dihapus, lihat 6.5). **Logo tech stack melayang mengorbit** di sekitarnya, pelan seperti satelit. Jauh di belakang, tile spreadsheet berantakan mengambang samar | Hero |
| **2. The reach** | Saat scroll dimulai, **Bos menjulurkan tangan** (urutan gambar diputar mengikuti scroll). Begitu tangan terjulur penuh, **7 kartu karya terbang keluar dari telapak tangan** ke arah kamera dan membentuk busur. Logo orbit berputar sedikit lebih cepat lalu tenang lagi | Hero ke Level up |
| **3. Level 1** | Kamera melaju melewati Bos, menembus kartu, masuk ke awan **tile spreadsheet berantakan** (angka, `#REF!`, sel kuning, baris miring) | Level up, kalimat 1 |
| **4. Lock in** | Tile terbang, berputar, lalu **mengunci rapi jadi grid** | Level up, kalimat 2 |
| **5. Level 1000** | Grid naik menjadi **kota sistem isometrik**. Tiap bangunan mewakili satu demo. Kamera terbang pelan di atasnya, bangunan menyala sesuai kartu yang aktif | Level up kalimat 3, lalu Work |
| **6. Horizon** | Kamera naik perlahan, kota mengecil di bawah, langit biru gelap tenang dengan grid samar. Tetap bergerak halus agar terasa satu dunia | How I work, About, Proof |
| **7. Last tile** | Satu tile terakhir jatuh ke tempatnya di kota lalu diam | Contact |

- **Bar XP tipis** di tepi layar terisi seiring scroll, dari `LVL 1` ke `LVL 1000`. Ini satu-satunya elemen bertema game yang terlihat terus.
- **Di HP**, babaknya sama tapi lebih pendek dan lebih ringan (lihat 6.4 dan 6.5). Kartu karya tetap terbang dari tangan, tetapi jumlah logo orbit dan tile dikurangi.

### 4.2 Arah visual: biru profesional (disetujui Bos)

Semua token ditaruh di **satu file** `styles/tokens.css`. Material 3D memakai token yang sama.

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--bg` | `#060B16` (navy hampir hitam) | Latar utama dan langit 3D |
| `--surface` | `#0D1628` | Kartu |
| `--surface-2` | `#13203A` | Kartu saat hover, panel |
| `--text` | `#EAF1FF` | Teks utama |
| `--muted` | `#8C9BB5` | Teks kecil |
| `--primary` | `#2F6BFF` (biru elektrik) | Tombol utama, link, bangunan yang menyala |
| `--accent` | `#4FD1FF` (cyan) | Bar XP, glow halus, garis orbit |
| `--grid` | `#1C2B47` | Garis tile spreadsheet dan grid kota |
| `--warn` | `#F5C451` | Hanya untuk sel kuning dan `#REF!` di babak berantakan |

- Tombol utama: teks `#FFFFFF` di atas `--primary`. Cek kontras minimal 4,5:1.
- **Tanpa ungu.** Hindari gradasi ungu-biru yang sudah terlalu umum dipakai brand AI. Glow cukup satu warna (`--accent`) dengan opasitas rendah.
- **Font:** satu monospace untuk aksen (`LVL`, angka, label kecil), misalnya JetBrains Mono, dan satu sans-serif bersih untuk teks, misalnya Inter. Keduanya di-host sendiri, maksimal 2 berkas variable font.
- **Material 3D:** matte, sedikit plastik, biru dan navy dari token. Bangunan yang aktif memakai emissive `--primary`. Tanpa tekstur foto realistis.
- **Logo:** wordmark `LVL1000` monospace + badge kecil `AI` dalam kotak, warna `--text` dengan badge `--primary`. Buat sebagai SVG sederhana. Bos bisa mengganti filenya nanti.

---

## 5. Struktur halaman

### 5.1 Rute

| Rute | Isi |
|---|---|
| `/` | Beranda EN |
| `/id` | Beranda ID |
| `/work/[slug]` dan `/id/karya/[slug]` | Halaman studi kasus per demo (7 halaman per bahasa) |
| `/404` | Halaman kosong bertema "level not found" (di Next: `app/not-found.tsx`, bukan rute biasa) |

Slug EN dan ID berbeda (`/work/x` dan `/id/karya/x`), jadi peta pasangannya ada di satu tempat (`lib/i18n.ts`) supaya `hreflang` dan tombol ganti bahasa tidak berujung 404.

**Sudah diputuskan Bos (12 Des 2026):** bahasa default di `/` adalah **Inggris**. Versi Indonesia di `/id`. Tombol ganti bahasa ada di header.

### 5.2 Beranda (urutan bagian)

| # | Bagian | 3D atau animasi | Isi |
|---|---|---|---|
| 1 | **Hero** | Babak 1 dan 2: Bos + orbit tech stack, tangan terjulur, kartu karya terbang | Headline, subjudul, 2 tombol (teks di kiri, Bos di kanan) |
| 2 | **The level up** | Babak 3 sampai 5: menembus tile, tile mengunci jadi grid, grid jadi kota | 3 kalimat singkat yang muncul bergantian sesuai progres scroll |
| 3 | **Level map / Work** | Kamera terbang pelan di atas kota, tiap bangunan menyala saat kartunya aktif | 7 kartu demo |
| 4 | **How I work** | DOM, angka langkah dan bar XP terisi per langkah | 4 langkah |
| 5 | **About** | DOM, foto Bos dengan reveal halus | Cerita singkat |
| 6 | **Proof** | DOM | Bukti yang boleh dipakai saja |
| 7 | **Contact** | Satu tile spreadsheet "terakhir" jatuh ke tempatnya lalu diam | Ajakan + email + WhatsApp |
| 8 | Footer | | Link sosial, bahasa, kredit |

### 5.3 Teks beranda (EN)

Teks ini sudah melalui pengecekan gaya. Claude Code tidak boleh menambah kata sifat atau klaim.

**Hero**
- Eyebrow: `LVL1000AI · APPLIED AI FOR REAL BUSINESSES`
- H1: `Spreadsheets are level 1. Systems are level 1000.`
- Sub: `I turn the messy spreadsheets your business runs on into simple web apps, with AI doing the boring parts.`
- Tombol utama: `Send me your spreadsheet` (membuka email dengan subjek terisi)
- Tombol kedua: `Try the demos` (gulir ke Work)

**The level up** (tiga kalimat bergantian)
1. `Five people edit the same sheet. Someone breaks a formula. Nobody knows when.`
2. `I map how the work actually flows, then build the rules the sheet never had.`
3. `What's left is a small app your team opens every morning, and a weekly summary written by AI.`

**Work**
- Judul: `Seven systems you can try right now`
- Catatan kecil di bawah judul: `All seven are demos I built to show how I work.`

**How I work**
1. `Send a sample` · `A short call, and you share the spreadsheet that hurts most.`
2. `Get a written spec` · `One to two pages and a clear quote before any work starts.`
3. `Watch it get built` · `Weekly video updates. Everything is tested before you see it.`
4. `Hand over` · `Two rounds of changes, a short guide, and it's yours.`

**About**
- `I'm Aldy. I studied economics, ran a small food business, and planned what to buy from my own Excel sales sheet. Later I built dashboards for overseas clients as a freelance analyst.`
- `Now I build business software by directing AI coding agents. I write the spec, design the data and test the result. The AI types the code.`

**Proof** (hanya fakta yang sudah dikonfirmasi)
- `7 live demo systems`
- `Every release runs [N] automated checks` (isi [N] dengan jumlah tes asli situs baru setelah Fase 5. Jangan menyalin angka 68 dari situs lama)
- `Freelance analyst for overseas clients, 2023 to 2024`
- `3.4K subscribers on my YouTube channel` (data Desember 2026)

**Contact**
- H2: `Send me the one task that eats most of your week.`
- Sub: `I'll tell you honestly whether a system is worth it.`
- Tombol: email `aldyalfarisy24@gmail.com`, WhatsApp `+62 814-1053-8887`

**Versi ID:** terjemahkan dengan register santai-profesional ("Anda"), mengikuti aturan yang sama. Ambil kosakata dari teks situs lama kalau cocok.

### 5.4 Data 7 demo

Buat `content/demos.ts`. Setiap demo berisi: `slug`, `name`, `problem` (EN/ID), `what` (EN/ID), `forWho`, `url`, `poster` (gambar), `video` (opsional, dari situs lama), `building3d` (id bangunan di kota). Isi teks EN untuk 4 demo utama diambil dari `Draf 4 Studi Kasus EN.docx`. 3 demo lainnya (CRM, LMS, KAVANA) ditulis singkat dengan pola yang sama, dari teks situs lama.

| Slug | Nama | URL demo | Bangunan di kota |
|---|---|---|---|
| `pos-evo` | Sokara POS EVO | pos.aldyalfarisy.my.id | Toko kecil dengan kanopi |
| `accounting` | Sokara Accounting | sokaraaccountingdemo.netlify.app | Kantor dengan buku besar |
| `hrms` | Sokara HRMS | hrms.aldyalfarisy.my.id | Kafe dengan jam dinding |
| `sanctuary` | Sokara Sanctuary | spa.aldyalfarisy.my.id | Ruang spa dengan tanaman |
| `crm` | Sokara CRM | crm.aldyalfarisy.my.id | Menara kecil dengan papan kanban |
| `lms` | Sokara LMS | lms.aldyalfarisy.my.id | Sekolah |
| `kavana` | KAVANA | kavana.aldyalfarisy.my.id | Gudang dengan kardus |

---

## 6. Sistem 3D

### 6.1 Arsitektur

- **Kamera menyambung (desktop wajib):** satu jalur kamera `CatmullRomCurve3` untuk posisi dan satu lagi untuk titik pandang, membentang dari babak 1 sampai 7. Progres scroll seluruh halaman dipetakan ke jalur ini lewat **keyframe per bagian**: offset tiap `<section>` diukur saat load dan saat resize, lalu dinormalisasi. Hasilnya, kamera tidak pernah melompat walau tinggi bagian berbeda-beda. Gerakan kamera dihaluskan dengan damping (`maath/easing` atau lerp) supaya tidak kaku saat scroll cepat.
- **Satu `<Canvas>` bersama** untuk seluruh beranda, di posisi `fixed` di belakang konten (`z-index` di bawah teks, `pointer-events: none` kecuali saat interaksi 3D dibutuhkan). Jangan membuat banyak Canvas.
- Scene dibagi jadi beberapa "babak" yang dikendalikan **satu nilai progres scroll** (0 sampai 1) dari ScrollTrigger. Semua posisi tile, kamera, dan bangunan dihitung dari nilai ini di `useFrame`. Jangan memicu re-render React per frame.
- Komponen 3D di-load **lazy** (`next/dynamic`, `ssr: false`) setelah konten pertama tampil (`requestIdleCallback` atau setelah event `load`).
- **Render berhenti saat tidak perlu:** `frameloop="always"` selama tab aktif dan Canvas terlihat (6.7 menuntut selalu ada gerak), `frameloop="never"` saat tab tersembunyi. Di HP, batasi render idle sekitar 30 FPS supaya baterai awet.

### 6.2 Aset

**Fase awal (wajib, tanpa menunggu Bos):** semua bentuk dibuat **prosedural di kode**.
- Tile spreadsheet: `BoxGeometry` tipis + teks sel via `drei/Text` (SDF), atau tekstur kanvas kecil yang dipakai bersama. Gunakan `InstancedMesh` untuk semua tile (target 60 sampai 120 tile di desktop, 24 sampai 40 di HP).
- Bangunan kota: gabungan box dan cylinder low-poly. Cukup untuk lulus Fase 2.

**Fase lanjutan (wajib, Fase 4b): Claude Code membuat aset di Blender.** Prosedural hanya untuk membuka jalan. Versi final memakai aset Blender supaya bentuk, cahaya, dan bayangannya lebih kaya.

**Cara utama: Blender lewat terminal (mode background).**
- Semua aset dibuat dengan **skrip Python (bpy)** di `blender/scripts/`, misalnya `build_city.py`, `build_stack_badges.py`, `build_cards.py`. Dijalankan dengan `blender -b -P blender/scripts/build_city.py -- --out public/models/city.glb`.
- Karena semuanya skrip, aset bisa dibuat ulang kapan saja dan revisinya cukup mengubah angka di skrip.
- Setiap aset punya skrip render pratinjau (`render_preview.py`, Eevee, 1280 px). Claude Code membuka PNG hasilnya, menilai sendiri, memperbaiki, baru melapor.
- Lokasi `blender.exe` di laptop Bos dicek di awal Fase 4b, lalu dicatat di `CLAUDE.md`. **Per 12 Des 2026 Blender belum terdeteksi** (tidak ada di PATH maupun `C:\Program Files\Blender Foundation`). Prasyarat Fase 4b: Bos memasang Blender 5.2 LTS atau memberi tahu lokasinya.
- **Panggang (bake)** cahaya dan ambient occlusion ke tekstur supaya di web terlihat kaya tanpa membebani HP.

**Cara tambahan (opsional): Blender MCP.** Untuk mengutak-atik scene yang sedang terbuka di Blender sambil melihat screenshot viewport. Pasang `uv`, lalu `claude mcp add blender uvx mcp-for-blender` dan `uvx mcp-for-blender install-addon`, lalu aktifkan add-on di Blender. Ini proyek komunitas, bukan resmi Blender. Matikan centang telemetri di pengaturan add-on. Add-on ini menjalankan kode Python apa pun di Blender, jadi simpan file `.blend` sebelum dipakai dan pakai hanya untuk proyek ini.

**Batas aset (berlaku untuk dua cara di atas):**

| Aset | Batas |
|---|---|
| Satu bangunan | maksimal 2.000 segitiga |
| Seluruh kota | maksimal 25.000 segitiga |
| Tekstur | maksimal 1024 px, satu atlas bersama, KTX2 atau WebP |
| Total `.glb` beranda | maksimal 1,5 MB (desktop), 600 KB (versi HP) |
| Animasi | dalam `.glb` sebagai klip bernama (`idle`, `lit`), maksimal 3 klip per aset |
| Penamaan | `bld_pos`, `bld_accounting`, dan seterusnya sesuai kolom slug |

Pipeline kompres: `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp`. Simpan hasilnya di `public/models/`. Sediakan versi `-mobile.glb` yang lebih ringan.

**Karakter 3D:** tidak dipakai untuk Bos (Bos tampil lewat gambar asli, lihat 6.5). Kalau nanti dipakai, ambil gaya low-poly dari studio AnimGOD Bos (karakter yang sudah didesain ulang). Jangan memakai karakter atau aset yang mirip milik pihak lain.

### 6.3 Interaksi

| Perangkat | Interaksi |
|---|---|
| Desktop | Kamera sedikit mengikuti kursor (parallax maksimal 3 derajat). Hover kartu demo menyalakan bangunannya. Klik bangunan membuka halaman demo |
| HP | Tile bergerak pelan sendiri. Tap kartu menyalakan bangunan. **Tanpa** sensor gerak secara default. Kalau mau, sediakan tombol kecil "Tilt to play" yang meminta izin orientasi perangkat (iOS butuh izin eksplisit) |
| Keyboard | Semua kartu dan tombol bisa dicapai dengan Tab. Fokus menyalakan bangunan sama seperti hover |

### 6.4 Kualitas bertingkat (wajib)

Buat `useQualityTier()` yang menentukan tier saat awal, lalu menyesuaikan saat berjalan dengan `PerformanceMonitor` dari drei.

| Tier | Kapan | Isi |
|---|---|---|
| **Tinggi** | Desktop, GPU bagus, FPS stabil di atas 55 | DPR sampai 2, bloom halus, bayangan lembut, 120 tile |
| **Sedang** | HP kelas menengah atau FPS 40 sampai 55 | DPR maksimal 1,5, tanpa postprocessing, bayangan dipanggang (baked), 40 tile |
| **Rendah** | HP lemah, `navigator.deviceMemory` 4 atau kurang, atau FPS di bawah 30 selama 2 detik | DPR 1, 24 tile, kota disederhanakan, tanpa animasi idle |
| **Tanpa 3D** | WebGL tidak tersedia, `prefers-reduced-motion: reduce`, mode hemat data, atau 3D gagal dimuat | Gambar poster statis hasil render scene yang sama (`public/poster/hero.avif` dan `city.avif`), animasi DOM minimal |

Tier tidak boleh berganti bolak-balik. Kalau turun sekali, tetap turun.

### 6.5 Bos di dalam scene (gambar asli, diputar mengikuti scroll)

**Sumber gambar Bos, pilih satu:**

| Jalur | Bahan dari Bos | Hasil | Catatan |
|---|---|---|---|
| **A. Rekam video** (disarankan) | Video 3 sampai 4 detik dari HP | Gerak tangan paling asli dan halus | Usahanya sama dengan memotret satu foto |
| **B. Satu foto + AI video** | 1 foto, lalu dibuat jadi video gerakan tangan dengan tool image-to-video yang biasa Bos pakai di AnimGOD | Bisa hampir sama hidupnya dengan Jalur A | Buat 5 sampai 10 versi, pilih yang **jarinya tetap lima, wajah tetap mirip, dan baju tidak berubah**. Minta latar polos supaya mudah dihapus |
| **C. Foto saja, tanpa gerak tangan** | 1 foto | Foto diberi kedalaman (2,5D) sehingga terasa timbul saat kamera bergerak, plus napas halus. **Tangan tidak bergerak**, kartu karya terbang dari samping Bos | Paling ringan, paling kurang hidup. Pakai kalau A dan B belum sempat |

**Jalur C, cara membuatnya:** buat depth map dari foto dengan model depth estimation yang jalan lokal (misalnya Depth Anything). Pasang foto di bidang dengan cukup banyak titik, geser titik-titiknya sesuai depth map (displacement halus). Tambahkan gerak napas lewat shader (skala dada naik turun sekitar 0,5 persen, siklus 4 detik). Hasilnya bergeser seperti benda nyata saat kamera dan kursor bergerak, tidak datar seperti kardus.

**Semua jalur:** rim light biru dari belakang (di shader), bayangan lembut di lantai, dan pantulan samar di lantai navy yang sedikit mengilap. Tiga hal ini yang membuat Bos terasa berdiri **di dalam** dunia 3D, bukan ditempel di atasnya.

Bagian di bawah ini berlaku untuk Jalur A dan B.

**Cara kerja:** rekaman Bos menjulurkan tangan dipecah jadi urutan gambar ber-latar transparan. Gambar itu dipasang di sebuah bidang (plane) di dalam scene 3D, selalu menghadap kamera di babak 1 dan 2. Progres scroll babak 2 menentukan frame mana yang tampil: scroll maju, tangan terjulur, scroll mundur, tangan kembali.

**Sementara gambar Bos belum ada:** pakai siluet placeholder (bidang abu-abu berbentuk orang, atau foto Bos yang sudah ada dengan latar dihapus) supaya Fase 2 tidak menunggu.

**Panduan rekaman untuk Bos:**

| Hal | Ketentuan |
|---|---|
| Kamera | 4K atau 1080p, 60 fps, **di tripod, tidak bergerak sama sekali** |
| Bingkai | Pinggang ke atas, orientasi tegak (portrait). Sisakan ruang di sisi tangan yang terjulur |
| Latar | Dinding polos yang warnanya kontras dengan baju dan kulit. Kalau pakai green screen, jangan pakai baju hijau |
| Cahaya | Terang dan rata dari depan, tanpa bayangan keras di dinding |
| Baju | Polos, gelap atau biru, tanpa logo dan tanpa motif kecil |
| Gerakan | Diam menatap kamera 0,5 detik, lalu **menjulurkan tangan kanan ke depan dengan telapak terbuka ke atas** (seperti menyodorkan sesuatu) selama sekitar 2 detik, lalu tahan 1 detik dengan senyum tipis. Badan tidak ikut bergeser |
| Jumlah | Rekam 5 kali, pilih yang paling halus |
| Opsional | Satu klip 3 detik diam sambil sedikit bernapas untuk animasi idle sebelum scroll |

**Pengolahan (dikerjakan Claude Code):**
1. Hapus latar per frame dengan alat matting berbasis AI yang jalan di laptop Bos (misalnya MediaPipe selfie segmentation yang sudah ada di stack Bos, atau model matting video sejenis). Rapikan tepi rambut dan tangan.
2. Ambil **60 frame** untuk desktop (tinggi 1200 px) dan **30 frame** untuk HP (tinggi 720 px), dibagi rata sepanjang gerakan.
3. Simpan sebagai **WebP dengan alpha**, kualitas sekitar 80, di `public/sequence/desktop/` dan `public/sequence/mobile/`.
4. Muat bertahap: frame pertama ikut di awal sebagai poster, lalu setiap frame ke-4, lalu sisanya. Selama frame belum lengkap, tampilkan frame terdekat yang sudah ada.
5. Anggaran: total urutan desktop maksimal **3 MB**, HP maksimal **900 KB**. Kalau lewat, turunkan kualitas atau jumlah frame (boleh sampai 48 desktop / 24 HP tanpa perlu bertanya).

**Batasan:**
- Rekaman Bos hanya dipakai di situs Bos sendiri.
- Tier "tanpa 3D": tampilkan frame terakhir (tangan terjulur) sebagai gambar statis di samping headline.

### 6.6 Orbit tech stack dan kartu karya

**Logo yang mengorbit:** hanya tools yang benar-benar Bos pakai di proyek yang boleh tampil (lihat `DAFTAR_PROJECT_DAN_TECH_STACK.md`). Usulan 10 sampai 12 logo untuk desktop, 6 untuk HP:

React · Next.js · TypeScript · Tailwind CSS · three.js · Google Apps Script · Google Sheets · Excel · Power BI · SQLite · Blender · Remotion

- Ambil **SVG resmi** dari halaman brand atau media kit masing-masing. Boleh dibuat satu warna (putih atau `--text`) **hanya kalau panduan brand logo itu mengizinkan**. Jangan mengubah bentuk logo.
- **Produk Microsoft dan Google (Excel, Power BI, Google Sheets, Google Apps Script) memakai badge teks**, bukan logo, karena panduan brand mereka membatasi pemakaian ikon produk. Logo hanya untuk proyek open-source sesuai lisensinya.
- Untuk nama model AI (Claude, Gemini, dan sejenisnya), pakai **badge teks** saja, bukan logo.
- Bentuk 3D: cakram tipis atau kartu kecil dengan logo sebagai tekstur, sedikit memantulkan cahaya. Pakai `InstancedMesh` atau satu atlas tekstur supaya hemat.
- Gerak: 2 sampai 3 cincin orbit dengan kemiringan berbeda, kecepatan pelan dan tidak sama, sedikit naik turun. Logo selalu menghadap kamera supaya terbaca.
- Hover (desktop): logo membesar sedikit dan namanya muncul sebagai label kecil. Label juga tersedia untuk pembaca layar lewat daftar teks tersembunyi "Tools I build with".

**Kartu karya yang terbang dari tangan:**
- 7 kartu memakai poster demo dari situs lama sebagai tekstur, dengan nama demo di bawahnya.
- Titik awal kartu adalah posisi telapak tangan di frame terakhir urutan gambar (simpan koordinatnya di `content/sequence.ts`).
- Kartu terbang dengan jalur melengkung dan sedikit berputar, lalu membentuk busur di depan Bos. Setelah babak 2, kartu ikut terbawa ke kota dan masing-masing "mendarat" di bangunannya. Inilah benang merah yang membuat scene terasa menyambung.

### 6.7 Standar "hidup banget" (wajib)

**Aturannya: di posisi scroll mana pun, walau pengunjung tidak menyentuh apa-apa, selalu ada sesuatu yang bergerak halus.** Tidak ada layar yang membeku. Tapi gerakannya pelan dan tenang, tidak ramai.

| Babak | Yang membuatnya hidup |
|---|---|
| Bos (1, 2) | Napas pelan saat diam (dari klip idle Jalur A, versi AI Jalur B, atau shader Jalur C). Rim light berdenyut sangat pelan |
| Orbit logo (1, 2) | Logo **menjauh sedikit saat kursor mendekat** lalu kembali pelan (efek magnet). Kecepatan orbit naik sebentar saat tangan terjulur |
| Kartu karya (2) | Jejak cahaya tipis saat terbang (`Trail` dari drei). Saat di-hover, kartu miring mengikuti kursor (tilt 3D maksimal 8 derajat) |
| Tile berantakan (3) | Angka di beberapa sel **berganti pelan seperti sedang diketik**. Sel `#REF!` berkedip samar |
| Grid (4) | Saat tile mengunci, ada kilatan cahaya tipis yang menjalar sepanjang garis grid |
| Kota (5) | **Partikel data mengalir di antara bangunan** seperti lalu lintas (titik-titik kecil di sepanjang kurva, pakai instancing). Jendela bangunan menyala bergiliran pelan |
| Langit (6, 7) | Debu cahaya melayang tipis, grid langit bergeser sangat pelan |
| Kamera (semua) | Tidak pernah diam total: melayang halus dengan amplitudo kecil saat pengunjung berhenti menggulir |

- Semua ini **mati** saat `prefers-reduced-motion` aktif dan berkurang sesuai tier (6.4). Di tier Rendah, cukup napas Bos dan partikel kota.
- **Tes hidup (masuk gerbang Fase 4):** rekam 10 detik tanpa menyentuh apa pun di 5 posisi scroll (Hero, tengah Level up, Work, About, Contact). Di setiap rekaman harus ada gerakan, dan FPS tetap sesuai Bagian 8.

---

## 7. Animasi DOM

- **Teks hero:** H1 **sudah terlihat penuh di HTML awal** (ia elemen LCP, Bagian 8). Animasi SplitText per kata hanya untuk eyebrow dan subjudul, 600 ms total, sekali saat halaman dibuka. H1 cukup bergeser halus tanpa pernah disembunyikan.
- **Bagian 2 (The level up):** di-pin selama sekitar 200% tinggi layar di desktop, 120% di HP. Tiga kalimat berganti sesuai progres.
- **Kartu demo:** masuk dengan sedikit naik dan memudar. Hover: kartu sedikit terangkat dan tepi berwarna aksen (Motion).
- **Perpindahan halaman:** View Transitions React. Gambar poster kartu "terbang" menjadi gambar utama di halaman studi kasus.
- **Kursor kustom:** tidak usah. Kursor bawaan lebih ramah.
- `prefers-reduced-motion`: semua animasi diganti dengan perubahan opacity sederhana di bawah 200 ms, tanpa pin dan tanpa parallax.

---

## 8. Anggaran performa

Diukur dengan Lighthouse CI di simulasi HP (Moto G Power, 4G lambat) dan desktop.

| Ukuran | HP | Desktop |
|---|---|---|
| Performance | minimal **85** | minimal **95** |
| LCP | di bawah 2,5 detik, **elemen LCP wajib teks H1**, bukan Canvas | di bawah 1,5 detik |
| CLS | di bawah 0,05 | di bawah 0,05 |
| INP | di bawah 200 ms | di bawah 200 ms |
| JS awal (gzip), tanpa chunk 3D | di bawah 150 KB | sama |
| Chunk 3D (gzip), dimuat lazy | di bawah 350 KB | sama |
| Urutan gambar Bos | maksimal 900 KB | maksimal 3 MB |
| Logo orbit (atlas) | maksimal 150 KB | maksimal 250 KB |
| FPS saat scroll | minimal 30 (tier sedang) | minimal 55 |
| Accessibility | minimal 98 | minimal 98 |
| SEO | 100 | 100 |

Catatan jujur untuk Bos: situs lama menargetkan performa HP 90. Dengan 3D, target realistisnya 85. Selisih ini disebabkan oleh chunk 3D, dan diterima karena 3D dimuat setelah teks tampil.

---

## 9. SEO dan teknis

- Static export, semua rute di-prerender. `sitemap.xml`, `robots.txt`.
- **Canonical ke `https://www.aldyalfarisy.xyz/...`** di setiap halaman. Jangan menunjuk ke `.my.id` (bug di situs sekarang).
- `hreflang` `en`, `id`, dan `x-default` (ke EN).
- JSON-LD: `Person` (Aldy Alfarisy), `Organization` (LVL1000AI), `WebSite`. Halaman demo: `SoftwareApplication` **tanpa** `offers`, `aggregateRating`, atau `review`.
- Gambar OG per halaman (1200x630), dibuat dari poster scene.
- Header keamanan di `vercel.json` (HSTS, CSP mode report-only dulu, `frame-src` untuk domain demo).
- Redirect 301 dari `aldyalfarisy.my.id` ke `www.aldyalfarisy.xyz` diatur di project Vercel lama **saat launch**, bukan sebelumnya.

---

## 10. Fase kerja dan gerbang

Setiap fase diakhiri dengan **laporan singkat ke Bos** (screenshot desktop 1440 dan HP 390, plus hasil tes). Jangan lanjut ke fase berikutnya sebelum gerbangnya lulus.

| Fase | Isi | Gerbang lulus |
|---|---|---|
| **0. Setup** | Repo di `KerjaanAI\PortofolioAldylvl1000`, cek dan kunci versi, `CLAUDE.md` proyek berisi aturan Bagian 2 dan 8, token, font, Playwright jalan | `npm run build` lolos, halaman kosong ter-deploy di preview Vercel |
| **1. Isi dulu** | Semua rute, teks EN dan ID, data 7 demo, halaman studi kasus, SEO, **tanpa 3D sama sekali** | Situs lengkap dan bisa dipakai tanpa 3D. Lighthouse HP minimal 95. axe 0 pelanggaran serius |
| **2. 3D prosedural** | Canvas bersama, **jalur kamera menyambung**, siluet placeholder Bos, orbit logo, kartu karya terbang, tile, grid, kota low-poly prosedural | Babak 1 sampai 7 jalan menyambung di desktop tanpa lompatan kamera, dan versi ringkasnya jalan di HP. FPS sesuai anggaran |
| **2b. Bos masuk scene** | Olah gambar Bos sesuai jalur yang dipilih (6.5), pasang urutan gambar, sinkronkan titik telapak tangan dengan kartu | Jalur A atau B: tangan terjulur mengikuti scroll maju dan mundur tanpa kedip. Jalur C: foto terasa timbul saat kamera bergerak. Anggaran ukuran lulus |
| **3. Kualitas bertingkat** | `useQualityTier`, PerformanceMonitor, poster fallback, reduced motion, mode tanpa WebGL | Tes Playwright memaksa tiap tier dan lulus. Mematikan WebGL tetap menampilkan semua isi |
| **4. Gerak dan rasa** | SplitText hero, pin bagian 2, hover dan fokus kartu menyalakan bangunan, View Transitions, bar XP | **Tes hidup** (6.7) lulus. Rekaman video 20 detik desktop dan HP dikirim ke Bos untuk direview |
| **4b. Aset Blender** | Claude Code membuat bangunan kota, badge logo 3D, dan kartu karya lewat skrip Blender (6.2), panggang cahaya, kompres, ganti versi prosedural | Render pratinjau tiap aset dilampirkan di laporan. Segitiga dan ukuran sesuai 6.2. Anggaran performa tetap lulus |
| **5. Optimasi dan tes** | Lighthouse CI, visual regression, tes klik semua link, tes di HP sungguhan (Bos) | Semua angka Bagian 8 tercapai. Bos sudah membuka di HP-nya sendiri |
| **6. Launch** | Pasang domain `www.aldyalfarisy.xyz` ke project baru, redirect `.my.id`, cek canonical | Bos menyetujui. Situs lama diarsipkan, tidak dihapus |

---

## 11. Struktur folder

Catatan: gerbang Lighthouse HP 95 di Fase 1 lebih tinggi dari target akhir 85 karena Fase 1 belum memuat 3D. Ini disengaja.

**Titik boleh launch:** setelah Fase 1 dan 3 lulus, situs sudah layak tayang. Fase 2, 2b, 4, dan 4b boleh menyusul.

```
PortofolioAldylvl1000/
├── CLAUDE.md                 aturan proyek (salin dari Bagian 2 + 8) + lokasi blender.exe
├── docs/PLAN.md              file plan ini
├── blender/                  scripts/ (bpy), previews/ (PNG pratinjau), source/ (.blend)
├── app/
│   ├── layout.tsx
│   ├── page.tsx              beranda EN
│   ├── id/page.tsx           beranda ID
│   ├── work/[slug]/page.tsx
│   └── id/karya/[slug]/page.tsx
├── components/
│   ├── sections/             Hero, LevelUp, Work, HowIWork, About, Proof, Contact, Footer
│   ├── three/                Experience.tsx, CameraPath.tsx, OperatorSequence.tsx, StackOrbit.tsx, WorkCards.tsx, SpreadsheetTiles.tsx, City.tsx, Buildings/
│   └── ui/                   Button, Card, XpBar, LanguageSwitch
├── content/                  en.ts, id.ts, demos.ts, stack.ts, sequence.ts
├── lib/                      quality.ts, scroll-progress.ts, i18n.ts, seo.ts
├── styles/                   tokens.css, globals.css
├── public/
│   ├── models/               *.glb dan *-mobile.glb
│   ├── poster/               poster fallback hasil render
│   ├── sequence/             desktop/ dan mobile/, urutan WebP Bos menjulurkan tangan
│   ├── logos/                SVG resmi tech stack + atlas tekstur
│   └── demos/                poster dan video demo dari situs lama
└── tests/                    e2e, a11y, visual, perf, quality-tiers
```

---

## 12. Yang perlu Bos putuskan atau siapkan

| # | Hal | Kapan dibutuhkan |
|---|---|---|
| 1 | ~~Bahasa default~~ | Sudah: Inggris |
| 2 | ~~Palet warna~~ | Sudah: biru profesional (font masih bisa diganti lewat `tokens.css`) |
| 3 | Foto profil untuk bagian About | Sebelum Fase 1 selesai (sementara pakai placeholder abu-abu) |
| 3b | **Pilih jalur gambar Bos** (A video, B foto + AI video, C foto saja) dan siapkan bahannya sesuai 6.5 | Sebelum Fase 2b (Fase 2 jalan dulu dengan siluet) |
| 4 | ~~Aset Blender~~ | Sudah: dibuat Claude Code di Fase 4b. Bos cukup memastikan Blender terpasang |
| 5 | Tes di HP sungguhan | Fase 5 |
| 6 | Persetujuan launch dan pindah domain | Fase 6 |

---

## 13. Hal yang sering salah (cegah sejak awal)

- Canvas menutupi teks sehingga link tidak bisa diklik. Cek `pointer-events`.
- Re-render React di setiap frame karena state scroll disimpan di `useState`. Pakai `ref` dan baca di `useFrame`.
- Lenis aktif di HP sehingga scroll terasa berat. Aktifkan hanya untuk `(pointer: fine)`.
- `SplitText` memecah teks tanpa `aria-label` sehingga pembaca layar membaca huruf per huruf. Pakai opsi aksesibilitas bawaan atau `aria-label` di elemen induk.
- Model `.glb` dimuat ulang di setiap rute. Gunakan `useGLTF.preload` sekali, dan cache di service worker hanya kalau Bos meminta PWA.
- Mengarang isi studi kasus. Semua teks demo diambil dari dokumen sumber di Bagian 1.
- Urutan gambar Bos dimuat sebagai elemen `<img>` satu per satu sehingga ratusan request menumpuk. Muat lewat `createImageBitmap` dan antrean kecil (maksimal 6 request bersamaan).
- Logo orbit menutupi wajah Bos. Batasi orbit di belakang dan samping kepala, jangan melintas di depan wajah.
- **Bos terlihat seperti kardus** karena kamera berputar terlalu jauh ke samping. Selama Bos terlihat, sudut kamera terhadap bidang gambar Bos maksimal 15 derajat. Setelah itu kamera lewat di samping Bos sambil Bos memudar, bukan memutarinya.
- Aset Blender dibuat manual dengan klik lalu hilang atau tidak bisa direvisi. Semua aset wajib lahir dari skrip di `blender/scripts/`.
- Kamera melompat saat ukuran jendela berubah karena offset bagian tidak diukur ulang. Ukur ulang saat `resize` dan setelah font selesai dimuat.
