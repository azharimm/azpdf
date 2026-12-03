import { useEffect, useState } from "react";
import { applyTheme, readThemeMode, writeThemeMode, type ThemeMode } from "../core/theme";

const NEXT: Record<ThemeMode, ThemeMode> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const LABELS: Record<ThemeMode, string> = {
  light: "Terang",
  dark: "Gelap",
  system: "Sistem",
};

const GLYPHS: Record<ThemeMode, string> = {
  light: "☀",
  dark: "☾",
  system: "◐",
};

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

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

  return (
    <button
      type="button"
      onClick={cycle}
      title={`Tema: ${LABELS[mode]} (klik untuk ganti)`}
      aria-label={`Tema saat ini ${LABELS[mode]}. Klik untuk ganti tema.`}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-card px-2.5 text-xs text-ink-soft hover:text-ink"
    >
      <span aria-hidden="true">{GLYPHS[mode]}</span>
      <span aria-hidden="true">{LABELS[mode]}</span>
    </button>
  );
}
