# AzPDF

**Rapikan PDF, simpan hasilnya, tetap di perangkatmu.**

AzPDF adalah aplikasi open source untuk mengolah PDF langsung di browser:
menggabungkan, mengekstrak, menyusun ulang, memutar, dan menghapus halaman,
serta membuat PDF dari gambar. Dokumen diproses 100% di perangkat pengguna —
tanpa akun, tanpa unggahan berkas.

## Status

Dokumen acuan: `PRD_AzPDF.md` dan `AZPDF_UI_SPEC.md` (di luar repo ini).
Proyek masih tahap awal. Yang sudah ada:

- **Phase 1 — Fondasi UI & State (sedang berjalan):** kerangka aplikasi,
  token desain, store workspace dengan undo/redo, kontrak protokol Web Worker,
  komponen dasar, beranda + workspace + panduan privasi.
- Impor dan pemrosesan PDF sungguhan menyusul di Phase 2. Workspace saat ini
  memakai data contoh.

## Stack

- **Bun** — runtime & tooling.
- **TanStack Router + Vite** — SPA React 19 + TypeScript. (TanStack Start
  tidak dipakai karena tidak ada logika server.)
- **Tailwind CSS v4** — token desain "Archival Desk & Crisp Cut".
- **TanStack Store** — state workspace + riwayat undo/redo.
- **Font self-host** — Plus Jakarta Sans & JetBrains Mono (tanpa CDN).
- Rencana: **PDF.js** (render), **pdf-lib** (manipulasi), Web Worker, PWA.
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
  core/        # state, limits, worker protocol, theme
  features/    # fitur per domain (workspace, dst.)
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
