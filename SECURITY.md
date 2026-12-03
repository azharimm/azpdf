# Kebijakan Keamanan

## Versi yang didukung

Perbaikan keamanan hanya untuk kode terbaru di branch `main`.

## Model ancaman

AzPDF 100% berjalan di perangkat pengguna dan tidak punya backend:

- tidak ada berkas yang diunggah; isi dokumen tidak pernah meninggalkan browser
- tidak ada akun, cookie sesi, atau basis data server
- build produksi memuat CSP `default-src 'self'` yang memblokir koneksi keluar

Risiko yang relevan terutama ada di sisi browser pengguna (mis. dokumen jahat
yang memanfaatkan celah parser PDF.js). AzPDF juga **bukan** alat
sanitasi/redaction — lihat catatan privasi di README.

## Melaporkan kerentanan

Jangan buka issue publik untuk kerentanan. Gunakan **GitHub Security
Advisories** di tab *Security* repo ini:
<https://github.com/azharimm/azpdf/security/advisories/new>.

Sertakan versi/commit, browser, langkah reproduksi, dan dampak. Kami berupaya
menanggapi dalam 7 hari kerja dan mohon beri waktu sebelum pengungkapan publik.

## Cakupan

Termasuk: kode di repo ini serta dependensi yang dipaketkan (PDF.js, pdf-lib).
Tidak termasuk: layanan hosting, browser, atau ekstensi pihak ketiga.
