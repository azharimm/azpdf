/**
 * Kamus teks AzPDF (Fase 1, kerangka).
 *
 * `id` = sumber kebenaran, kata per kata dari paket desain / bundle live.
 * `en` = terjemahan baru (desain hanya Bahasa Indonesia) — perlu ditinjau.
 *
 * Fase 1 baru memuat teks global (kerangka aplikasi, navigasi, tema, status
 * offline, tombol umum). Teks per layar dipindahkan ke sini saat layarnya
 * dibangun ulang (Fase 2 dst.), dan Fase 8 menuntaskan terjemahan `en`.
 */
export const id = {
  "app.title": "AzPDF — Rapikan PDF di perangkatmu",
  "skip.link": "Lewati ke konten utama",
  "nav.home": "Beranda",
  "nav.privacy": "Privasi & Offline",
  "theme.light": "Terang",
  "theme.dark": "Gelap",
  "theme.system": "Sistem",
  "theme.title": "Tema: {mode} (klik untuk ganti)",
  "theme.aria": "Tema saat ini {mode}. Klik untuk ganti tema.",
  "offline.label": "Status offline",
  "offline.ready": "Siap offline",
  "offline.notReady": "Offline belum siap",
  "offline.unsupported": "Offline tidak didukung",
  "offline.error": "Offline gagal disiapkan",
  "lang.label": "Bahasa",
  "lang.id": "ID",
  "lang.en": "EN",
  "common.close": "Tutup",
  "common.cancel": "Batal",
  "common.undo": "Undo",
  "common.redo": "Redo",
} as const;

export type MessageKey = keyof typeof id;

export const en: Record<MessageKey, string> = {
  "app.title": "AzPDF — Tidy up PDFs on your device",
  "skip.link": "Skip to main content",
  "nav.home": "Home",
  "nav.privacy": "Privacy & Offline",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "System",
  "theme.title": "Theme: {mode} (click to change)",
  "theme.aria": "Current theme {mode}. Click to change the theme.",
  "offline.label": "Offline status",
  "offline.ready": "Ready offline",
  "offline.notReady": "Offline not ready",
  "offline.unsupported": "Offline unsupported",
  "offline.error": "Offline setup failed",
  "lang.label": "Language",
  "lang.id": "ID",
  "lang.en": "EN",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.undo": "Undo",
  "common.redo": "Redo",
};

export const messages: Record<"id" | "en", Record<MessageKey, string>> = {
  id,
  en,
};
