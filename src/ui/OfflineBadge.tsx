import { usePwaStatus } from "../core/pwa/usePwaStatus";
import { StatusBadge } from "./StatusBadge";

/**
 * Indikator "Siap offline" yang faktual (Phase 4 / F13).
 * Teks + glyph non-warna agar status tidak hanya dibedakan lewat warna (F15).
 */
export function OfflineBadge({ className }: { className?: string }) {
  const { offline } = usePwaStatus();

  if (offline === "ready") {
    return (
      <StatusBadge tone="ok" glyph="✓" className={className}>
        Siap offline
      </StatusBadge>
    );
  }
  if (offline === "unsupported") {
    return (
      <StatusBadge tone="neutral" glyph="—" className={className}>
        Offline tidak didukung
      </StatusBadge>
    );
  }
  if (offline === "error") {
    return (
      <StatusBadge tone="warn" glyph="!" className={className}>
        Offline gagal disiapkan
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="warn" glyph="◌" className={className}>
      Offline belum siap
    </StatusBadge>
  );
}
