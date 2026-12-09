import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { PageItem, SourceDoc } from "../../../core/state/types";
import { Button } from "../../../ui/Button";
import { Modal } from "../../../ui/Modal";
import { usePageThumbnail } from "../usePageThumbnail";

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
  const thumbnail = usePageThumbnail(page ?? EMPTY_PAGE, doc);

  if (!page) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Pratinjau halaman ${number} dari ${total}`}
      width="lg"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          icon={<ArrowLeft size={15} />}
          onClick={onPrev}
          disabled={number <= 1}
        >
          Sebelumnya
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={onNext}
          disabled={number >= total}
        >
          Berikutnya
          <span aria-hidden="true" className="inline-flex">
            <ArrowRight size={15} />
          </span>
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
        <div className="origin-center transition-transform" style={{ transform: `scale(${zoom})` }}>
          <div
            className="flex items-center justify-center overflow-hidden rounded-sm border border-line bg-white shadow-md"
            style={{
              width: 320,
              aspectRatio: "1 / 1.414",
              transform: `rotate(${page.rotation}deg) scale(${
                page.rotation === 90 || page.rotation === 270 ? 0.72 : 1
              })`,
            }}
          >
            {thumbnail ? (
              <img
                src={thumbnail}
                alt={`Pratinjau ${doc?.name ?? "dokumen"} halaman ${page.sourcePageIndex + 1}`}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-xs text-ink-soft">Memuat pratinjau…</span>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

const EMPTY_PAGE: PageItem = {
  id: "__none__",
  sourceDocId: "__none__",
  sourcePageIndex: 0,
  rotation: 0,
};
