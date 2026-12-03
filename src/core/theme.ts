/**
 * Preferensi tema. Ini menyimpan preferensi tampilan saja (bukan konten
 * dokumen), jadi aman disimpan di localStorage. Tidak ada isi file yang
 * pernah ditulis ke penyimpanan browser.
 */
export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "azpdf:theme";

export function readThemeMode(): ThemeMode {
  if (typeof localStorage === "undefined") return "system";
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "light" || value === "dark" ? value : "system";
}

export function writeThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Mode incognito / storage penuh: abaikan, tema tetap berlaku untuk sesi ini.
  }
}

function systemPrefersDark(): boolean {
  return (
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function resolveTheme(mode: ThemeMode): "light" | "dark" {
  return mode === "system" ? (systemPrefersDark() ? "dark" : "light") : mode;
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(mode);
  document.documentElement.classList.toggle("dark", resolved === "dark");
}
