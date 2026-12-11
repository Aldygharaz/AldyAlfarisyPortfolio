# LVL1000AI Web

Situs portofolio LVL1000AI · Applied AI (Aldy Alfarisy). Rencana lengkap: `docs/PLAN.md`. Kerjakan **satu fase, satu laporan**.

## Aturan yang tidak boleh dilanggar (PLAN 2)
1. Tanpa harga di mana pun.
2. Tanpa angka karangan, testimoni, logo klien, atau klien karangan. Tujuh sistem selalu disebut **demo**.
3. Proyek terlarang tidak tampil: Sokara FORGE, ScriptSkin MLBB, patch TikTok LIVE Studio, ePlus AI Toolkit / googleAI, Ytplayer, optimizer emulator.
4. Tanpa em dash dan en dash. Tanpa frasa generik AI (seamless, unlock, empower, revolutionize, game-changer, "not just X but Y").
5. Isi tidak bergantung pada 3D. WebGL mati atau `prefers-reduced-motion` = semua isi dan tombol tetap ada.
6. Scroll asli tidak dibajak di HP. Lenis hanya untuk `(pointer: fine)`.
7. Tanpa suara otomatis, popup, atau chatbot.
8. Nama dan URL demo tetap seperti di `content/demos.ts`.
9. Studi kasus tidak boleh mengklaim demo sudah punya fitur AI (belum ada).

## Anggaran performa (PLAN 8)
HP: Performance ≥ 85 (Fase 1 tanpa 3D: ≥ 95), LCP < 2,5 s dengan elemen LCP = H1, CLS < 0,05, JS awal < 150 KB gzip, chunk 3D < 350 KB gzip.
Desktop: Performance ≥ 95, LCP < 1,5 s. Accessibility ≥ 98, SEO 100 di keduanya.

## Perintah
- `npm run build`: static export ke `out/`, lalu `scripts/postbuild.mjs` (salinan payload prefetch Next 16.5) dan `scripts/check-copy.mjs` (aturan teks).
- `npm test`: Playwright (desktop 1440 dan HP 390), termasuk axe. Butuh `out/` terbaru.
- Screenshot laporan: `MSYS_NO_PATHCONV=1 node scripts/shot.cjs <prefix> / /work/hrms` (server `npx serve out -l 4173` harus jalan). `FULL=0` untuk viewport saja.
- Lighthouse: `CHROME_PATH=<chromium playwright> npx lighthouse@12 http://localhost:4173/ --chrome-flags=--headless=new`.

## Catatan teknis
- Satu sumber: teks di `content/en.ts` dan `content/id.ts`, demo di `content/demos.ts`, fakta di `content/site.ts`, token warna di `styles/tokens.css`, rute EN/ID di `lib/i18n.ts`.
- Root layout tunggal (`<html lang="en">`); `/id` menyetel `lang="id"` lewat skrip kecil di `app/id/layout.tsx`, dan `Shell` memberi atribut `lang` per halaman.
- Tombol memakai `--primary-strong` (#2558E8) karena putih di atas `--primary` hanya 4,50:1.
- Font self-hosted lewat `next/font/local` (Inter `display: optional` + preload, JetBrains Mono `swap`).
- `.demo-grid` memakai `content-visibility: auto` supaya poster tidak dimuat sebelum LCP.
- Proof "[N] automated checks" diisi lewat `SITE.automatedChecks` setelah Fase 5. Selama `null`, barisnya tidak tampil.
- Foto Bos: siluet placeholder (`components/ui/Silhouette.tsx`) sampai Bos mengirim foto atau video.
- Blender: belum terpasang per 12 Des 2026. Catat lokasi `blender.exe` di sini saat Fase 4b.
