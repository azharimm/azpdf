import { useState } from "react";
import type { PageItem, SourceDoc } from "../../../core/state/types";
import { Button } from "../../../ui/Button";
import { Modal } from "../../../ui/Modal";

const ZOOMS = [0.75, 1, 1.5] as const;

interface PreviewModalProps {
  open: boolean;
  page: PageItem | null;
  doc: SourceDoc | undefined;
  number: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PreviewModal({
  open,
  page,
  doc,
  number,
  total,
  onClose,
  onPrev,
  onNext,
}: PreviewModalProps) {
  const [zoom, setZoom] = useState(1);

  if (!page) return null;

  return (
    <Modal open={open} onClose={onClose} title={`Pratinjau halaman ${number} dari ${total}`} width="lg">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={onPrev} disabled={number <= 1}>
          ← Sebelumnya
        </Button>
        <Button size="sm" variant="secondary" onClick={onNext} disabled={number >= total}>
          Berikutnya →
        </Button>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        {ZOOMS.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={zoom === value ? "primary" : "ghost"}
            onClick={() => setZoom(value)}
            aria-pressed={zoom === value}
          >
            {Math.round(value * 100)}%
          </Button>
        ))}
        <span className="ml-auto truncate text-xs text-ink-soft">
          {doc?.name ?? "—"} · hal sumber {page.sourcePageIndex + 1}
        </span>
      </div>

      <div className="flex max-h-[60vh] justify-center overflow-auto rounded-md border border-line bg-rail p-4">
        <div
          className="aspect-[1/1.414] rounded-sm border border-line bg-white shadow-md transition-transform"
          style={{ width: 320, transform: `scale(${zoom}) rotate(${page.rotation}deg)` }}
        >
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/2 rounded bg-neutral-300" />
            <div className="h-2 w-full rounded bg-neutral-200" />
            <div className="h-2 w-full rounded bg-neutral-200" />
            <div className="h-24 w-full rounded bg-neutral-100" />
            <div className="h-2 w-full rounded bg-neutral-200" />
            <div className="h-2 w-3/4 rounded bg-neutral-200" />
          </div>
        </div>
      </div>
    </Modal>
  );
}
