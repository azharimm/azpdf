import { defineConfig, type Plugin } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { VitePWA } from 'vite-plugin-pwa'

import { tanstackRouter } from '@tanstack/router-plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Content-Security-Policy produksi (Phase 4 hardening).
 *
 * `default-src 'self'` memblokir setiap origin eksternal, sehingga janji
 * privasi "tidak ada dokumen yang dikirim ke mana pun" juga ditegakkan oleh
 * kebijakan browser, bukan hanya oleh kode. `connect-src 'self'` berarti tidak
 * ada unggahan/telemetry yang mungkin. Diterapkan hanya pada build agar dev
 * server (HMR, eval, websocket) tetap berjalan.
 */
const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

function cspPlugin(): Plugin {
  return {
    name: 'azpdf-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '</head>',
        `    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />\n  </head>`,
      )
    },
  }
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    viteReact(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'AzPDF — Rapikan PDF di perangkatmu',
        short_name: 'AzPDF',
        description:
          'Gabung, ekstrak, susun, putar, dan hapus halaman PDF — serta ubah JPEG/PNG menjadi PDF. Diproses di perangkatmu, tanpa akun dan tanpa unggah.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f7f5f0',
        theme_color: '#dc2626',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Sertakan modul worker PDF.js (.mjs) agar render tetap jalan offline.
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,ico,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // Klaim klien segera setelah aktivasi agar halaman benar-benar
        // dikendalikan service worker (syarat offline). Pembaruan tetap
        // menunggu persetujuan pengguna karena `registerType: "prompt"`.
        clientsClaim: true,
      },
      // Dev tidak memakai service worker; status offline hanya jujur di build.
      devOptions: { enabled: false },
    }),
    cspPlugin(),
  ],
})

export default config
