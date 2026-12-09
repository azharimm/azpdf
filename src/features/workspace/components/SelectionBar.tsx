import { RotateCcw, RotateCw, Trash2, X } from "lucide-react";
import { useLocale } from "../../../core/i18n";

interface SelectionBarProps {
  count: number;
  visible: boolean;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onDelete: () => void;
  onClear: () => void;
}

/**
 * Bar aksi mengambang khusus layar sempit (≤ 640px) saat halaman terpilih.
 */
export function SelectionBar({
  count,
  visible,
  onRotateLeft,
  onRotateRight,
  onDelete,
  onClear,
}: SelectionBarProps) {
  const { t } = useLocale();
  const tabIndex = visible ? undefined : -1;

  return (
    <div className={`selbar ${visible ? "on" : ""}`} aria-hidden={!visible}>
      <span className="mono">{t("ws.selCount", { n: count })}</span>
      <button
        type="button"
        className="iconbtn"
        tabIndex={tabIndex}
        onClick={onRotateLeft}
        aria-label={t("ws.rotateCcw")}
      >
        <RotateCcw size={16} />
      </button>
      <button
        type="button"
        className="iconbtn"
        tabIndex={tabIndex}
        onClick={onRotateRight}
        aria-label={t("ws.rotateCw")}
      >
        <RotateCw size={16} />
      </button>
      <button
        type="button"
        className="iconbtn del"
        tabIndex={tabIndex}
        onClick={onDelete}
        aria-label={t("ws.deleteSelection")}
      >
        <Trash2 size={16} />
      </button>
      <button
        type="button"
        className="iconbtn"
        tabIndex={tabIndex}
        onClick={onClear}
        aria-label={t("ws.clearSelection")}
      >
        <X size={16} />
      </button>
    </div>
  );
}
