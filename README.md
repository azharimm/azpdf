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
- **Phase 2 — Fitur Inti (sedang berjalan):** impor PDF sungguhan (PDF.js),
  thumbnail asli tiap halaman, pilih/putar/susun ulang/hapus, ekstrak rentang
  halaman, pratinjau, dan ekspor hasil via pdf-lib.

Phase 3 (PWA/offline) dan seterusnya menyusul.

## Stack

- **Bun** — runtime & tooling.
- **TanStack Router + Vite** — SPA React 19 + TypeScript. (TanStack Start
  tidak dipakai karena tidak ada logika server.)
- **Tailwind CSS v4** — token desain "Archival Desk & Crisp Cut".
- **TanStack Store** — state workspace + riwayat undo/redo.
- **PDF.js** (`pdfjs-dist`) — render halaman impor & thumbnail, di Web Worker.
- **pdf-lib** — validasi dokumen sumber dan penulisan PDF hasil ekspor.
- **Font self-host** — Plus Jakarta Sans & JetBrains Mono (tanpa CDN).
- Rencana selanjutnya: **PWA/offline**, impor gambar ke PDF.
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
    pdf/       # pdfjs loader, inspect, thumbnail cache, export (pdf-lib)
    state/     # model, reducer, store, riwayat undo/redo
    limits.ts  # batas uji perangkat (provisional)
    workers/   # kontrak protokol Web Worker
    theme.ts
  features/
    workspace/ # grid halaman, kartu, toolbar, pratinjau
    extract/   # parser rentang halaman
    export/    # dialog ekspor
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
