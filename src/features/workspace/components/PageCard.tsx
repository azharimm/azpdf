import { ArrowLeft, ArrowRight, Check, RotateCcw, RotateCw, X, ZoomIn } from "lucide-react";
import type { PageItem, SourceDoc } from "../../../core/state/types";
import { useLocale } from "../../../core/i18n";
import { Chip, docColor } from "../../../ui/Chip";
import { usePageThumbnail } from "../usePageThumbnail";

export interface PageCardProps {
  page: PageItem;
  doc: SourceDoc | undefined;
  /** Nomor halaman hasil (indeks workspace + 1). */
  number: number;
  selected: boolean;
  onToggle: () => void;
  onMove: (delta: -1 | 1) => void;
  onRotate: (deg: 90 | -90) => void;
  onPreview: () => void;
  onDelete: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

function PagePlaceholder() {
  return (
    <span className="dz-page-ph" aria-hidden="true">
      <span className="l l1" />
      <span className="l l2" />
      <span className="l l3" />
      <span className="b" />
    </span>
  );
}

/**
 * Isi satu kartu halaman (paritas `.pc` paket desain). Elemen `<li class="pc">`
 * pembungkus + handler seret disediakan PageGrid; komponen ini mengurus
 * thumbnail, badge nomor/rotasi, tanda pilih, chip asal, dan aksi kartu.
 */
export function PageCard({
  page,
  doc,
  number,
  selected,
  onToggle,
  onMove,
  onRotate,
  onPreview,
  onDelete,
  canMoveUp,
  canMoveDown,
}: PageCardProps) {
  const { t } = useLocale();
  const color = doc ? docColor(doc.colorIndex) : undefined;
  const thumbnail = usePageThumbnail(page, doc);
  const sideways = page.rotation === 90 || page.rotation === 270;
  const padded = String(number).padStart(2, "0");

  const ariaLabel = t("ws.card.aria", {
    n: padded,
    source: `${doc?.name ?? "dokumen"} · hal ${page.sourcePageIndex + 1}`,
    rot: page.rotation !== 0 ? t("ws.card.rot", { deg: page.rotation }) : "",
    state: selected ? t("ws.card.selected") : t("ws.card.unselected"),
  });

  return (
    <>
      <button
        type="button"
        className="pc-th"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={ariaLabel}
      >
        <span
          className="pc-pg"
          style={{ transform: `rotate(${page.rotation}deg) scale(${sideways ? 0.72 : 1})` }}
        >
          {thumbnail ? (
            <img src={thumbnail} alt="" draggable={false} />
          ) : (
            <PagePlaceholder />
          )}
        </span>
        <span className="pnum mono">{padded}</span>
        <span className="prot mono">{`${page.rotation}°`}</span>
        <span className="pselring" aria-hidden="true" />
        <span className="ptick" aria-hidden="true">
          <Check size={14} strokeWidth={3} />
        </span>
      </button>

      <Chip color={color}>
        {t("ws.chip", { file: doc?.name ?? "—", n: page.sourcePageIndex + 1 })}
      </Chip>

      <div className="pc-act">
        <button
          type="button"
          className="iconbtn"
          onClick={() => onMove(-1)}
          disabled={!canMoveUp}
          aria-label={t("ws.moveLeft", { n: number })}
        >
          <ArrowLeft size={15} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={() => onMove(1)}
          disabled={!canMoveDown}
          aria-label={t("ws.moveRight", { n: number })}
        >
          <ArrowRight size={15} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={() => onRotate(-90)}
          aria-label={t("ws.rotateCardCcw", { n: number })}
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={() => onRotate(90)}
          aria-label={t("ws.rotateCardCw", { n: number })}
        >
          <RotateCw size={15} />
        </button>
        <button
          type="button"
          className="iconbtn"
          onClick={onPreview}
          aria-label={t("ws.preview", { n: number })}
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          className="iconbtn del"
          onClick={onDelete}
          aria-label={t("ws.deletePage", { n: number })}
        >
          <X size={15} />
        </button>
      </div>
    </>
  );
}
