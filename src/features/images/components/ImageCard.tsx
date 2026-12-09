import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useLocale } from "../../../core/i18n";
import type { DecodedImage } from "../../../core/image/types";

export interface ProjectImage extends DecodedImage {
  /** Object URL dari byte yang sudah dinormalisasi, untuk pratinjau. */
  url: string;
}

interface ImageCardProps {
  image: ProjectImage;
  /** Nomor urut (indeks + 1). */
  number: number;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

/**
 * Isi satu kartu gambar pada proyek Gambar ke PDF (paritas `.pc` di `.igrid`).
 * Pembungkus `<li className="pc">` dan penangan seret-urut disediakan ImageProject.
 */
export function ImageCard({
  image,
  number,
  onMove,
  onRemove,
  canMoveUp,
  canMoveDown,
}: ImageCardProps) {
  const { t } = useLocale();
  const format = image.mime === "image/png" ? "PNG" : "JPEG";
  const padded = String(number).padStart(2, "0");
  const ar = image.width / Math.max(1, image.height);

  return (
    <>
      <div className="ic-th">
        <span
          className="im"
          style={{
            aspectRatio: String(ar),
            ...(ar >= 0.707 ? { width: "100%" } : { height: "100%" }),
          }}
        >
          <img
            src={image.url}
            alt={t("img.card.alt", { name: image.name })}
            draggable={false}
          />
        </span>
        <span className="pnum mono" data-v={padded} aria-hidden="true" />
      </div>

      <div>
        <p className="ic-name" title={image.name}>
          {image.name}
        </p>
        <p className="ic-meta mono">
          {image.width}×{image.height} px · {format}
        </p>
      </div>

      <div className="pc-act">
        <button
          type="button"
          className="iconbtn"
          onClick={() => onMove(-1)}
          disabled={!canMoveUp}
          aria-label={t("img.card.moveUp", { n: number })}
        >
          <ArrowUp size={15} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={() => onMove(1)}
          disabled={!canMoveDown}
          aria-label={t("img.card.moveDown", { n: number })}
        >
          <ArrowDown size={15} />
        </button>
        <button
          type="button"
          className="iconbtn del"
          onClick={onRemove}
          aria-label={t("img.card.remove", { n: number })}
        >
          <X size={15} />
        </button>
      </div>
    </>
  );
}
