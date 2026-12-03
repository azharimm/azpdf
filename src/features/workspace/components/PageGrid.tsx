import { useMemo, useRef } from "react";
import type { PageItem } from "../../../core/state/types";
import { dispatch, useWorkspace } from "../../../core/state/store";
import { PageCard } from "./PageCard";

interface PageGridProps {
  onPreview: (page: PageItem) => void;
}

export function PageGrid({ onPreview }: PageGridProps) {
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const selected = useWorkspace((state) => state.selected);
  const dragging = useRef<string | null>(null);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const docMap = useMemo(() => new Map(docs.map((doc) => [doc.id, doc])), [docs]);

  /** Halaman yang dipengaruhi aksi kartu: seluruh pilihan bila kartu terpilih. */
  const targetsFor = (page: PageItem): string[] =>
    selectedSet.has(page.id) ? selected : [page.id];

  if (pages.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-card p-10 text-center text-sm text-ink-soft">
        Belum ada halaman. Tambahkan PDF untuk mulai bekerja.
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {pages.map((page, index) => {
        const ids = targetsFor(page);
        return (
          <div
            key={page.id}
            draggable
            onDragStart={(event) => {
              dragging.current = page.id;
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", page.id);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const sourceId = dragging.current ?? event.dataTransfer.getData("text/plain");
              if (!sourceId) return;
              const source = pages.find((p) => p.id === sourceId);
              if (!source) return;
              const moveIds = selectedSet.has(source.id) ? selected : [source.id];
              dispatch({ type: "move-to", ids: moveIds, toIndex: index });
              dragging.current = null;
            }}
          >
            <PageCard
              page={page}
              doc={docMap.get(page.sourceDocId)}
              number={index + 1}
              selected={selectedSet.has(page.id)}
              onToggle={() => dispatch({ type: "select", ids: [page.id], mode: "toggle" })}
              onMove={(delta) => dispatch({ type: "move", ids, delta })}
              onRotate={(deg) => dispatch({ type: "rotate", ids, deg })}
              onDelete={() => dispatch({ type: "delete", ids })}
              onPreview={() => onPreview(page)}
              canMoveUp={index > 0}
              canMoveDown={index < pages.length - 1}
            />
          </div>
        );
      })}
    </ul>
  );
}
