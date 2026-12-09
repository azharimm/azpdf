import { useLocale, type Locale } from "../core/i18n";
import { Segmented } from "./Segmented";

/**
 * Switch bahasa ID/EN. Tidak ada di paket desain (desain hanya Bahasa Indonesia)
 * sehingga gayanya mengikuti primitif `seg`/`.theme` agar menyatu (dev plan §4.8).
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <Segmented<Locale>
      className={className}
      ariaLabel={t("lang.label")}
      value={locale}
      onChange={setLocale}
      options={[
        { value: "id", label: t("lang.id") },
        { value: "en", label: t("lang.en") },
      ]}
    />
  );
}
