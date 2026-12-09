import { Moon, Sun, SunMoon } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import {
  getThemeMode,
  refreshSystemTheme,
  setThemeMode,
  subscribeThemeMode,
  type ThemeMode,
} from "../core/theme";
import { useLocale, type MessageKey } from "../core/i18n";

const NEXT: Record<ThemeMode, ThemeMode> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const LABEL_KEYS: Record<ThemeMode, MessageKey> = {
  light: "theme.light",
  dark: "theme.dark",
  system: "theme.system",
};

let systemListenerBound = false;

/**
 * Baca mode tema dari store bersama dan sikluskan Terang → Gelap → Sistem.
 * Beberapa instance (topbar + baris tab) tetap sinkron karena berbagi store.
 */
function useThemeMode(): [ThemeMode, () => void] {
  const mode = useSyncExternalStore(
    subscribeThemeMode,
    getThemeMode,
    () => "system" as ThemeMode,
  );

  useEffect(() => {
    if (systemListenerBound) return;
    systemListenerBound = true;
    const query = matchMedia("(prefers-color-scheme: dark)");
    query.addEventListener("change", refreshSystemTheme);
  }, []);

  return [mode, () => setThemeMode(NEXT[mode])];
}

/**
 * Pengalih tema Terang → Gelap → Sistem. Menampilkan ketiga ikon yang
 * saling silang-pudar sesuai mode aktif (paritas `.theme` paket desain).
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, cycle] = useThemeMode();
  const { t } = useLocale();

  const label = t(LABEL_KEYS[mode]);

  return (
    <button
      type="button"
      onClick={cycle}
      data-mode={mode}
      title={t("theme.title", { mode: label })}
      aria-label={t("theme.aria", { mode: label })}
      className={`theme ${className}`}
    >
      <span className="tico" aria-hidden="true">
        <Sun className="i-sun" size={16} />
        <Moon className="i-moon" size={16} />
        <SunMoon className="i-system" size={16} />
      </span>
      <span className="tl">{label}</span>
    </button>
  );
}
