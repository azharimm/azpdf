# Self-Hosting

Setelah dibangun, AzPDF hanya berkas statis — tidak ada server aplikasi, basis
data, atau API. Anda bisa menaruhnya di hosting statis apa pun yang mendukung
SPA fallback.

## Build

```bash
bun install --frozen-lockfile
bun run generate-routes
bun run build        # hasil di dist/
```

Mencoba hasil build secara lokal:

```bash
bun run preview
```

## Cloudflare Workers Static Assets (disarankan)

Repo sudah menyertakan `wrangler.jsonc` (aset dari `./dist`, dengan SPA
fallback). Deploy manual:

```bash
bunx wrangler deploy
```

Wrangler meminta login Cloudflare pada pemakaian pertama.

### Deploy otomatis lewat GitHub Actions

`.github/workflows/deploy.yml` membangun lalu men-deploy setiap push ke `main`.
Aktifkan dengan menambahkan dua *repository secret* (Settings → Secrets and
variables → Actions):

- `CLOUDFLARE_API_TOKEN` — token dengan izin *Workers Scripts: Edit*
- `CLOUDFLARE_ACCOUNT_ID` — Account ID Cloudflare Anda

Selama rahasia itu belum ada, langkah deploy dilewati dan workflow tetap hijau.
Setelah diisi, push ke `main` akan otomatis ter-deploy.

## Hosting statis lain

Unggah isi `dist/`. Dua hal wajib:

1. **SPA fallback** — arahkan rute yang tidak cocok ke `/index.html` dengan
   status 200. Contoh Nginx: `try_files $uri /index.html;`.
2. **Sajikan dari HTTPS** (atau `localhost`) agar Service Worker/offline aktif.

`public/_headers` disalin ke `dist/_headers` dan dipakai Cloudflare
(Pages & Workers Static Assets) untuk header keamanan. Hosting lain mungkin
mengabaikannya; setarakan di konfigurasi server bila perlu.

## Header keamanan

- `public/_headers` menetapkan `X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options`, dan `Permissions-Policy`.
- CSP `default-src 'self'` disuntikkan ke `index.html` saat build produksi
  (lihat `vite.config.ts`).
