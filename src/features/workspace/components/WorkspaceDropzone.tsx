import { CloudUpload, Plus } from "lucide-react";
import { DEVICE_LIMITS, detectDeviceProfile, formatBytes } from "../../../core/limits";
import { useLocale } from "../../../core/i18n";
import { Button } from "../../../ui/Button";

interface WorkspaceDropzoneProps {
  /** Buka pemilih berkas. */
  onPick: () => void;
  /** Berkas sedang diseret di atas area (status `.over`). */
  over: boolean;
}

/**
 * Dropzone halaman kosong (paritas `.dropzone` paket desain). Jalur input
 * tambahan: tombol "Tambah PDF" tetap ada, seret-lepas berkas menjadi cara
 * kedua. Status `over` dikelola oleh induk (PageGrid) agar satu penangan
 * seret-lepas berlaku untuk seluruh panggung.
 */
export function WorkspaceDropzone({ onPick, over }: WorkspaceDropzoneProps) {
  const { t } = useLocale();
  const profile = detectDeviceProfile();
  const limits = DEVICE_LIMITS[profile];
  const limitsLabel = t(
    profile === "mobile" ? "landing.limits.mobile" : "landing.limits.desktop",
  );
  const limitsRaw = `${limits.maxFiles} ${t("landing.limits.unit.file")} • ${
    limits.maxPages
  } ${t("landing.limits.unit.page")} • ${formatBytes(limits.maxTotalBytes)}`;

  return (
    <div className={`dropzone ${over ? "over" : ""}`}>
      <div className="dz-art" aria-hidden="true">
        <span className="dz-p p1" />
        <span className="dz-p p2" />
        <span className="dz-p p3" />
        <span className="dz-ic">
          <CloudUpload size={22} />
        </span>
      </div>

      <p className="dz-t">{over ? t("ws.drop.over") : t("ws.drop.idle")}</p>

      <div className="dz-cta">
        <Button variant="primary" icon={<Plus size={16} />} onClick={onPick}>
          {t("ws.addPdf")}
        </Button>
        <span className="dz-or">{t("ws.drop.or")}</span>
      </div>

      <p className="mono dz-lim">
        <span>{limitsLabel}</span> {limitsRaw}
      </p>
    </div>
  );
}
