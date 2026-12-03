import type { PageItem, SourceDoc } from "../../../core/state/types";
import { Chip, docColor } from "../../../ui/Chip";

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

function PagePlaceholder({ rotation }: { rotation: number }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <div
        className="h-[86%] w-[72%] rounded-sm border border-line bg-white shadow-sm"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <div className="space-y-1.5 p-2">
          <div className="h-1.5 w-1/2 rounded bg-neutral-300" />
          <div className="h-1 w-full rounded bg-neutral-200" />
          <div className="h-1 w-full rounded bg-neutral-200" />
          <div className="h-1 w-4/5 rounded bg-neutral-200" />
          <div className="mt-2 h-10 w-full rounded bg-neutral-100" />
          <div className="h-1 w-full rounded bg-neutral-200" />
          <div className="h-1 w-3/5 rounded bg-neutral-200" />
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
  const label = doc ? `${doc.name} · hal ${page.sourcePageIndex + 1}` : "dokumen";

  return (
    <li
      className={`group relative flex flex-col rounded-lg border bg-card p-2 transition-colors ${
        selected ? "border-accent ring-1 ring-accent/40" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`Halaman hasil ${number}, dari ${label}. ${selected ? "Terpilih" : "Belum terpilih"}.`}
        className="relative aspect-[1/1.414] w-full overflow-hidden rounded-md border border-line bg-rail"
      >
        <PagePlaceholder rotation={page.rotation} />
        <span className="absolute left-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-white">
          {String(number).padStart(2, "0")}
        </span>
        {page.rotation !== 0 ? (
          <span className="absolute right-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-white">
            {page.rotation}°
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
          className="h-7 w-7 rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={!canMoveDown}
          aria-label={`Pindahkan halaman ${number} ke kanan`}
          className="h-7 w-7 rounded border border-line text-ink-soft hover:text-ink disabled:opacity-40"
        >
          →
        </button>
        <button
          type="button"
          onClick={() => onRotate(-90)}
          aria-label={`Putar halaman ${number} 90 derajat berlawanan jarum jam`}
          className="h-7 w-7 rounded border border-line text-ink-soft hover:text-ink"
        >
          ⟲
        </button>
        <button
          type="button"
          onClick={() => onRotate(90)}
          aria-label={`Putar halaman ${number} 90 derajat searah jarum jam`}
          className="h-7 w-7 rounded border border-line text-ink-soft hover:text-ink"
        >
          ⟳
        </button>
        <button
          type="button"
          onClick={onPreview}
          aria-label={`Pratinjau halaman ${number}`}
          className="h-7 w-7 rounded border border-line text-ink-soft hover:text-ink"
        >
          ⌕
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Hapus halaman ${number} dari hasil`}
          className="ml-auto h-7 w-7 rounded border border-line text-danger hover:border-danger"
        >
          ✕
        </button>
      </div>
    </li>
  );
}
