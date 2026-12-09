import { Image as ImageIcon, Plus } from "lucide-react";
import { useLocale } from "../../../core/i18n";
import { Button } from "../../../ui/Button";

interface ImageDropzoneProps {
  /** Buka pemilih gambar. */
  onPick: () => void;
  /** Berkas sedang diseret di atas area (status `.over`). */
  over: boolean;
}

/**
 * Dropzone proyek Gambar ke PDF (paritas `.dropzone.img` paket desain).
 * Tombol "Tambah JPEG/PNG" tetap menjadi jalur utama, dan seret-lepas berkas
 * menjadi jalur input tambahan.
 */
export function ImageDropzone({ onPick, over }: ImageDropzoneProps) {
  const { t } = useLocale();

  return (
    <div className={`dropzone img ${over ? "over" : ""}`}>
      <div className="dz-art" aria-hidden="true">
        <span className="dz-p p1 ph" />
        <span className="dz-p p2 ph" />
        <span className="dz-p p3" />
        <span className="dz-ic">
          <ImageIcon size={22} />
        </span>
      </div>

      <p className="dz-t">{over ? t("ws.drag.image") : t("img.drop.idle")}</p>

      <div className="dz-cta">
        <Button variant="primary" icon={<Plus size={16} />} onClick={onPick}>
          {t("img.add")}
        </Button>
        <span className="dz-or">{t("ws.drop.or")}</span>
      </div>
    </div>
  );
}
