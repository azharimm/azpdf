import { ArrowDown, ArrowUp, X } from "lucide-react";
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

export function ImageCard({
  image,
  number,
  onMove,
  onRemove,
  canMoveUp,
  canMoveDown,
}: ImageCardProps) {
  const format = image.mime === "image/png" ? "PNG" : "JPEG";

  return (
    <div className="group relative flex flex-col rounded-lg border border-line bg-card p-2">
      <div className="relative aspect-[1/1.414] w-full overflow-hidden rounded-md border border-line bg-rail">
        <span className="absolute inset-0 flex items-center justify-center p-1.5">
          <img
            src={image.url}
            alt={`Pratinjau ${image.name}`}
            className="max-h-full max-w-full object-contain"
            draggable={false}
          />
        </span>
        <span className="absolute left-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-white">
          {String(number).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-2 space-y-0.5">
        <p className="truncate text-xs font-medium text-ink" title={image.name}>
          {image.name}
        </p>
        <p className="font-mono text-[11px] tabular-nums text-ink-soft">
          {image.width}×{image.height} px · {format}
        </p>
      </div>

      <div className="mt-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={!canMoveUp}
          aria-label={`Pindahkan gambar ${number} ke atas`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={!canMoveDown}
          aria-label={`Pindahkan gambar ${number} ke bawah`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          <ArrowDown size={14} />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus gambar ${number}`}
          className="ml-auto inline-grid h-7 w-7 place-items-center rounded border border-line text-danger hover:border-danger"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
