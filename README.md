# LVL1000AI Web

Situs portofolio Aldy Alfarisy. Next.js (static export), TypeScript, Tailwind, dan three.js. Dua bahasa: `/` dan `/id`.

Seluruh beranda memakai satu objek 3D: dinding 1.920 sel spreadsheet. Arah visual ada di [DESIGN.md](DESIGN.md), rencana di [docs/PLAN.md](docs/PLAN.md).

## Jalankan
```
npm install
npm run dev
```
Buka `http://localhost:3000/?3d`. `?3d` memaksa 3D tampil walau animasi sistem dimatikan, `?no3d` mematikannya.

## Build dan tes
```
npm run build
npm test
```
`npm run build` menulis situs ke `out/` dan memeriksa aturan teks. `npm test` memakai isi `out/`, jadi build dulu. Pertama kali: `npx playwright install chromium`.

| Skrip | Guna |
|---|---|
| `node scripts/stills.cjs` | Memotret ulang gambar diam dan gambar bagikan. Jalankan setelah scene berubah, lalu build lagi |
| `node scripts/fps.cjs` | Mengukur FPS di GPU asli |
| `node scripts/lh.cjs "/?3d"` | Lighthouse ringkas. Server: `npx serve out -l 4173` |

## Ganti foto
```
node scripts/portrait-cells.mjs <foto-tanpa-latar.png> --photo
npm run build
node scripts/stills.cjs
npm run build
```

## Ubah isi
Teks di `content/en.ts` dan `content/id.ts`, tujuh demo di `content/demos.ts`, fakta dan kontak di `content/site.ts`.
