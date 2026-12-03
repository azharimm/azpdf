# Dukungan Browser

AzPDF adalah SPA yang berjalan sepenuhnya di browser. Versi minimum di bawah
berasal dari fitur yang dipakai (terutama Tailwind CSS v4), bukan tebakan.

## Versi minimum

| Browser | Versi minimum | Basis |
| --- | --- | --- |
| Chrome / Edge / Brave / Opera (Chromium) | 111 | Kompatibilitas Tailwind CSS v4 |
| Firefox | 128 | Kompatibilitas Tailwind CSS v4 |
| Safari (macOS & iOS) | 16.4 | Kompatibilitas Tailwind CSS v4 |

Angka ini mengikuti [dokumentasi kompatibilitas Tailwind CSS v4](https://tailwindcss.com/docs/compatibility)
(Chrome 111, Safari 16.4, Firefox 128); v4 bergantung pada CSS modern seperti
`@property` dan `color-mix()`. PDF.js, pdf-lib, dan Service Worker sudah
tersedia jauh sebelum versi tersebut.

## Matriks fitur

| Fitur | Wajib? | Chromium ≥111 | Firefox ≥128 | Safari ≥16.4 |
| --- | --- | --- | --- | --- |
| Impor & validasi PDF, thumbnail, susun/putar/hapus, ekstrak, ekspor | Ya | ✓ | ✓ | ✓ |
| Gambar (JPEG/PNG) ke PDF | Ya | ✓ | ✓ | ✓ |
| Simpan offline & bisa dipasang (PWA / Service Worker) | Tidak, menurun dengan baik | ✓ | ✓ | ✓ |
| "Simpan ke folder pilihan" (File System Access API) | Tidak, jatuh ke unduhan biasa | ✓ | — | — |

Catatan:

- **Service Worker** butuh secure context (HTTPS, atau `localhost` saat
  pengembangan). Tanpa itu aplikasi tetap berjalan, hanya tanpa mode offline;
  status menampilkan "Offline tidak didukung".
- **File System Access API** (`showSaveFilePicker`) hanya ada di Chromium. Di
  browser lain AzPDF memakai unduhan standar — hasilnya sama, hanya tanpa
  dialog pilih folder.
- **JavaScript wajib aktif.** Tidak ada versi tanpa JS.

## Yang sudah diuji

Diuji otomatis dan manual pada **Chromium** (headless, protokol DevTools):
impor PDF, thumbnail, pilih/putar/hapus/undo/redo, ekstrak, impor gambar,
ekspor, audit jaringan (nol permintaan lintas-origin), audit aksesibilitas
(axe-core WCAG 2.1 A/AA, 0 pelanggaran), serta mode offline dengan server
dimatikan.

**Firefox dan Safari belum diuji di lingkungan ini.** Dukungannya dinyatakan
dari API dan versi minimum di atas, bukan dari hasil pengujian. Bila menemukan
masalah di keduanya, silakan buka issue.
