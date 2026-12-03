# AzPDF

**Rapikan PDF, simpan hasilnya, tetap di perangkatmu.**

AzPDF adalah aplikasi open source untuk mengolah PDF langsung di browser:
menggabungkan, mengekstrak, menyusun ulang, memutar, dan menghapus halaman,
serta membuat PDF dari gambar. Dokumen diproses 100% di perangkat pengguna —
tanpa akun, tanpa unggahan berkas.

## Status

Dokumen acuan: `PRD_AzPDF.md` dan `AZPDF_UI_SPEC.md` (di luar repo ini).
Proyek masih tahap awal. Yang sudah ada:

- **Phase 1 — Fondasi UI & State:** kerangka aplikasi, token desain, store
  workspace dengan undo/redo, kontrak protokol Web Worker, komponen dasar,
  beranda + workspace + panduan privasi.
- **Phase 2 — Fitur Inti:** impor PDF sungguhan (PDF.js), thumbnail asli tiap
  halaman, pilih/putar/susun ulang/hapus, ekstrak rentang halaman, pratinjau,
  dan ekspor hasil via pdf-lib.
- **Phase 3 — Gambar ke PDF:** JPEG/PNG → PDF, satu gambar
  satu halaman, opsi kertas A4/ikuti dimensi, orientasi, margin, tanpa crop,
  normalisasi orientasi EXIF, dan komposit transparansi ke putih.
- **Phase 4 — Hardening + PWA/offline:** aplikasi bisa dipasang dan dibuka
  offline (service worker + precache Workbox, indikator "Siap offline" yang
  faktual), pembatalan impor/penyusunan/ekspor dengan penjaga hasil basi,
  guard resource (LRU thumbnail + restart worker PDF.js), penegakan batas
  perangkat, dan sapuan aksesibilitas (skip link, semantik daftar, penanda
  pilihan non-warna, tanpa pelanggaran axe-core WCAG 2.1 A/AA).

Phase 5 dan seterusnya menyusul.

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
- **CSP ketat** disuntik saat build produksi (`default-src 'self'`) sebagai
  jaminan tidak ada koneksi keluar.
- Hosting rencana: **Cloudflare Workers Static Assets**.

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
```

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

## Privasi

Tidak ada dokumen, gambar, atau nama file yang dikirim ke server. Isi dokumen
hanya hidup selama sesi aplikasi dan tidak disimpan ke penyimpanan browser.
AzPDF **bukan** alat sanitasi/redaction. Lihat halaman `/privacy` di aplikasi.

## Lisensi

[MIT](./LICENSE)
