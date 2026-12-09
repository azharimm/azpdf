import { ArrowLeft, ArrowRight, Check, RotateCcw, RotateCw, X, ZoomIn } from "lucide-react";
import type { PageItem, SourceDoc } from "../../../core/state/types";
import { Chip, docColor } from "../../../ui/Chip";
import { usePageThumbnail } from "../usePageThumbnail";

interface PageCardProps {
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

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-[86%] w-[72%] rounded-sm border border-line bg-white p-2 shadow-sm">
        <div className="space-y-1.5">
          <div className="h-1.5 w-1/2 rounded bg-neutral-300" />
          <div className="h-1 w-full rounded bg-neutral-200" />
          <div className="h-1 w-full rounded bg-neutral-200" />
          <div className="mt-2 h-10 w-full rounded bg-neutral-100" />
          <div className="h-1 w-4/5 rounded bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}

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
  const color = doc ? docColor(doc.colorIndex) : undefined;
  const thumbnail = usePageThumbnail(page, doc);
  const sideways = page.rotation === 90 || page.rotation === 270;
  const padded = String(number).padStart(2, "0");

  return (
    <div
      className={`group relative flex flex-col rounded-lg border bg-card p-2 transition-colors ${
        selected ? "border-accent ring-1 ring-accent/40" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`Halaman ${padded}, dari ${
          doc ? `${doc.name} · hal ${page.sourcePageIndex + 1}` : "dokumen"
        }${page.rotation !== 0 ? `, rotasi ${page.rotation}°` : ""}. ${
          selected ? "Terpilih" : "Belum terpilih"
        }.`}
        className="relative aspect-[1/1.414] w-full overflow-hidden rounded-md border border-line bg-rail"
      >
        <span
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotate(${page.rotation}deg) scale(${sideways ? 0.72 : 1})`,
          }}
        >
          {thumbnail ? (
            <img
              src={thumbnail}
              alt=""
              className="max-h-full max-w-full object-contain"
              draggable={false}
            />
          ) : (
            <Placeholder />
          )}
        </span>
        <span
          aria-hidden="true"
          className="absolute left-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-white"
        >
          {padded}
        </span>
        {page.rotation !== 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white"
          >
            {page.rotation}°
          </span>
        ) : null}
        {selected ? (
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white"
          >
            <Check size={12} strokeWidth={3} />
          </span>
        ) : null}
      </button>

      <div className="mt-2">
        <Chip color={color} className="w-full">
          {doc?.name ?? "—"} · hal {page.sourcePageIndex + 1}
        </Chip>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={!canMoveUp}
          aria-label={`Pindahkan halaman ${number} ke kiri`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          <ArrowLeft size={14} />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={!canMoveDown}
          aria-label={`Pindahkan halaman ${number} ke kanan`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={() => onRotate(-90)}
          aria-label={`Putar halaman ${number} 90 derajat berlawanan jarum jam`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink"
        >
          <RotateCcw size={14} />
        </button>
        <button
          type="button"
          onClick={() => onRotate(90)}
          aria-label={`Putar halaman ${number} 90 derajat searah jarum jam`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink"
        >
          <RotateCw size={14} />
        </button>
        <button
          type="button"
          onClick={onPreview}
          aria-label={`Pratinjau halaman ${number}`}
          className="inline-grid h-7 w-7 place-items-center rounded border border-line text-ink-soft hover:text-ink"
        >
          <ZoomIn size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Hapus halaman ${number} dari hasil`}
          className="ml-auto inline-grid h-7 w-7 place-items-center rounded border border-line text-danger hover:border-danger"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
