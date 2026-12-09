import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { detectLocale, writeLocale, type Locale } from "./locale";
import { messages, type MessageKey } from "./messages";

type Vars = Record<string, string | number>;

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Vars) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/**
 * Menyediakan locale aktif + fungsi `t()`. Menjaga `<html lang>` dan judul
 * dokumen tetap sesuai locale. Tanpa dependensi eksternal dan tanpa memuat
 * apa pun dari jaringan (aman untuk CSP ketat).
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectLocale());

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = messages[locale]["app.title"];
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        writeLocale(next);
      },
      t: (key, vars) => interpolate(messages[locale][key] ?? messages.id[key] ?? key, vars),
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale harus dipakai di dalam <LocaleProvider>.");
  return context;
}
