import { Check, Minus, RotateCw, TriangleAlert } from "lucide-react";
import { useLocale } from "../core/i18n";
import { usePwaStatus } from "../core/pwa/usePwaStatus";
import { StatusBadge } from "./StatusBadge";

/**
 * Indikator "Siap offline" yang faktual (Phase 4 / F13).
 * Selalu menampilkan ikon + teks agar status tidak hanya dibedakan warna (F15).
 */
export function OfflineBadge({ className }: { className?: string }) {
  const { offline } = usePwaStatus();
  const { t } = useLocale();

  if (offline === "ready") {
    return (
      <StatusBadge tone="ok" icon={<Check size={13} />} className={className}>
        {t("offline.ready")}
      </StatusBadge>
    );
  }
  if (offline === "unsupported") {
    return (
      <StatusBadge tone="neutral" icon={<Minus size={13} />} className={className}>
        {t("offline.unsupported")}
      </StatusBadge>
    );
  }
  if (offline === "error") {
    return (
      <StatusBadge tone="warn" icon={<TriangleAlert size={13} />} className={className}>
        {t("offline.error")}
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="warn" icon={<RotateCw size={13} />} className={className}>
      {t("offline.notReady")}
    </StatusBadge>
  );
}
