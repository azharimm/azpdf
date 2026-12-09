import { Moon, Sun, SunMoon } from "lucide-react";
import { useEffect, useState } from "react";
import { applyTheme, readThemeMode, writeThemeMode, type ThemeMode } from "../core/theme";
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

/**
 * Pengalih tema Terang → Gelap → Sistem. Menampilkan ketiga ikon yang
 * saling silang-pudar sesuai mode aktif (paritas `.theme` paket desain).
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<ThemeMode>("system");
  const { t } = useLocale();

  useEffect(() => {
    const initial = readThemeMode();
    setMode(initial);
    applyTheme(initial);
    const query = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readThemeMode() === "system") applyTheme("system");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const cycle = () => {
    const next = NEXT[mode];
    setMode(next);
    writeThemeMode(next);
    applyTheme(next);
  };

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
