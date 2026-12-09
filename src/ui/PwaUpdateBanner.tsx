import { useLocale } from "../core/i18n";
import { applyPwaUpdate } from "../core/pwa/offline";
import { usePwaStatus } from "../core/pwa/usePwaStatus";
import { Button } from "./Button";

/**
 * Pemberitahuan versi baru (Phase 4). Hanya muncul saat service worker
 * menemukan pembaruan; tombol mengaktifkannya lalu memuat ulang.
 */
export function PwaUpdateBanner() {
  const { needRefresh } = usePwaStatus();
  const { t } = useLocale();
  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center justify-center gap-3 border-t border-line bg-card px-4 py-2 text-sm text-ink shadow-lg"
    >
      <span>{t("pwa.updateAvailable")}</span>
      <Button
        size="sm"
        variant="primary"
        onClick={() => {
          void applyPwaUpdate();
        }}
      >
        {t("pwa.reload")}
      </Button>
    </div>
  );
}
