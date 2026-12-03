# AzPDF

[![CI](https://github.com/azharimm/azpdf/actions/workflows/ci.yml/badge.svg)](https://github.com/azharimm/azpdf/actions/workflows/ci.yml)

**Rapikan PDF, simpan hasilnya, tetap di perangkatmu.**

AzPDF adalah aplikasi open source untuk mengolah PDF langsung di browser:
menggabungkan, mengekstrak, menyusun ulang, memutar, dan menghapus halaman,
serta membuat PDF dari gambar. Dokumen diproses 100% di perangkat pengguna —
tanpa akun, tanpa unggahan berkas.

## Fitur

- Gabung beberapa PDF menjadi satu dokumen.
- Ambil/ekstrak halaman atau rentang (mis. `1-3, 5, 7-8`).
- Atur: susun ulang (tombol atau drag), putar, dan hapus halaman, dengan undo/redo.
- Gambar ke PDF: JPEG/PNG → PDF, satu gambar satu halaman, opsi kertas A4 /
  ikuti dimensi, orientasi, margin, tanpa crop, normalisasi orientasi EXIF.
- Pratinjau halaman dengan navigasi dan zoom.
- Ekspor tanpa pernah menimpa berkas sumber.
- Bisa dipasang dan dijalankan **offline** (PWA).

Di luar cakupan versi ini: edit teks, OCR, kompresi, konversi Office, tanda
tangan digital, akun, dan penyimpanan cloud.

## Persyaratan

- **Bun** (lihat `packageManager` di `package.json`).
- Browser modern — lihat [BROWSER_SUPPORT.md](./BROWSER_SUPPORT.md).

## Menjalankan

```bash
bun install
bun run dev        # http://localhost:3000
```

Perintah lain:

```bash
bun run generate-routes   # regenerasi src/routeTree.gen.ts
bun run typecheck         # tsc --noEmit
bun run test              # vitest
bun run build             # build produksi ke dist/
bun run preview           # coba hasil build
bun run deploy            # deploy ke Cloudflare Workers (butuh login)
```

## Self-Hosting & Deploy

Hasil build hanya berkas statis. Panduan lengkap (Cloudflare Workers Static
Assets, hosting statis lain, SPA fallback, header keamanan) ada di
[SELF_HOSTING.md](./SELF_HOSTING.md). Deploy otomatis lewat
`.github/workflows/deploy.yml` dengan dua *repository secret* Cloudflare.

## Stack

- **Bun** — runtime & tooling.
- **TanStack Router + Vite** — SPA React 19 + TypeScript. (TanStack Start
  tidak dipakai karena tidak ada logika server.)
- **Tailwind CSS v4** — token desain "Archival Desk & Crisp Cut".
- **TanStack Store** — state workspace + riwayat undo/redo.
- **PDF.js** (`pdfjs-dist`) — render halaman impor & thumbnail, di Web Worker.
- **pdf-lib** — validasi dokumen sumber dan penulisan PDF hasil ekspor.
- **Font self-host** — Plus Jakarta Sans & JetBrains Mono (tanpa CDN).
- **PWA/offline** (`vite-plugin-pwa` + Workbox) — installable, precache aset
  inti, pembaruan menunggu persetujuan pengguna.
- **CSP ketat** disuntikkan saat build produksi (`default-src 'self'`) sebagai
  jaminan tidak ada koneksi keluar.
- Hosting: **Cloudflare Workers Static Assets**.

## Struktur

```
src/
  core/
    pdf/       # pdfjs loader, inspect, cache thumbnail (LRU), export (pdf-lib)
    image/     # decode/EXIF, tata letak halaman, build PDF dari gambar
    jobs/      # LatestJob: penjaga hasil basi untuk pekerjaan yang bisa dibatalkan
    pwa/       # registrasi service worker & status offline/update
    state/     # model, reducer, store, riwayat undo/redo
    limits.ts  # deteksi profil + batas uji perangkat (provisional)
    workers/   # kontrak protokol Web Worker
    theme.ts
  features/
    workspace/ # grid halaman, kartu, toolbar, pratinjau
    extract/   # parser rentang halaman
    export/    # dialog ekspor
    images/    # proyek Gambar ke PDF (atur urutan + pengaturan)
  ui/          # komponen presentasional
  a11y/        # util aksesibilitas
  routes/      # route TanStack Router (berkas)
```

## Privasi & Keamanan

Tidak ada dokumen, gambar, atau nama file yang dikirim ke server. Isi dokumen
hanya hidup selama sesi aplikasi dan tidak disimpan ke penyimpanan browser.
AzPDF **bukan** alat sanitasi/redaction. Lihat halaman `/privacy` di aplikasi
dan [SECURITY.md](./SECURITY.md) untuk kebijakan pelaporan kerentanan.

## Status

Phase 1–4 sudah selesai dan ter-merge; Phase 5 (rilis open source) adalah
penambahan dokumen, CI deploy, dan kebijakan ini.

Catatan kejujuran: **angka batas perangkat di `src/core/limits.ts` masih
provisional** — Phase 0 (benchmark memori/perangkat) belum dijalankan, jadi
batas final belum ditetapkan dari pengukuran. Dukungan browser juga sebagian
berbasis versi minimum API, bukan uji coba semua browser (lihat
[BROWSER_SUPPORT.md](./BROWSER_SUPPORT.md)).

## Kontribusi

Lihat [CONTRIBUTING.md](./CONTRIBUTING.md).

## Lisensi

[MIT](./LICENSE)
