# Berkontribusi

Terima kasih! Panduan singkat.

## Lingkungan

- **Bun** (lihat `packageManager` di `package.json`).
- `bun install`, lalu `bun run dev`.

## Sebelum mengirim PR

- `bun run typecheck`
- `bun run test`
- `bun run build`

Semua perubahan harus melewati CI (`.github/workflows/ci.yml`). Satu PR per
topik, judul yang jelas.

## Aturan

- Jangan menambahkan backend, akun, atau unggahan berkas — AzPDF harus tetap
  memproses 100% di perangkat.
- Jangan menulis rahasia/API key di kode; pakai variabel lingkungan.
- Jaga aksesibilitas: label bermakna, fokus terlihat, status tidak hanya warna.
- Ikuti gaya dan struktur kode yang sudah ada.

## Melaporkan bug

Buka issue dengan langkah reproduksi dan browser. Untuk masalah keamanan lihat
[SECURITY.md](./SECURITY.md).
