/**
 * Locale inti AzPDF (Fase 1). Disimpan di `localStorage['azpdf:lang']`, pola
 * sama seperti `azpdf:theme`. Default mengikuti `navigator.language`, dengan
 * Bahasa Indonesia sebagai fallback (bahasa kanonik paket desain).
 */
export type Locale = "id" | "en";

export const LOCALE_STORAGE_KEY = "azpdf:lang";

export function isLocale(value: unknown): value is Locale {
  return value === "id" || value === "en";
}

export function readStoredLocale(): Locale | null {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function detectLocale(): Locale {
  const stored = readStoredLocale();
  if (stored) return stored;
  const language = typeof navigator !== "undefined" ? navigator.language : "";
  return language.toLowerCase().startsWith("en") ? "en" : "id";
}

export function writeLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* localStorage bisa diblokir; abaikan. */
  }
}
