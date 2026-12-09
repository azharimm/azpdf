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

/**
 * Mode tema dibagikan lewat store kecil berbasis langganan supaya beberapa
 * `ThemeToggle` (mis. satu di topbar, satu di baris tab untuk layar kecil)
 * tetap sinkron. Tidak ada React di sini agar core tetap bebas framework.
 */
type ThemeListener = () => void;

const themeListeners = new Set<ThemeListener>();
let currentThemeMode: ThemeMode | null = null;

export function getThemeMode(): ThemeMode {
  if (currentThemeMode === null) currentThemeMode = readThemeMode();
  return currentThemeMode;
}

export function setThemeMode(mode: ThemeMode): void {
  currentThemeMode = mode;
  writeThemeMode(mode);
  applyTheme(mode);
  themeListeners.forEach((listener) => listener());
}

export function subscribeThemeMode(listener: ThemeListener): () => void {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

/** Terapkan ulang saat preferensi sistem berubah (hanya bila mode = system). */
export function refreshSystemTheme(): void {
  if (getThemeMode() === "system") {
    applyTheme("system");
    themeListeners.forEach((listener) => listener());
  }
}
