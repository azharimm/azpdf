import { useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import type { PageItem } from "../../../core/state/types";
import { dispatch, useWorkspace } from "../../../core/state/store";
import { useLocale } from "../../../core/i18n";
import { PageCard } from "./PageCard";
import { WorkspaceDropzone } from "./WorkspaceDropzone";

interface PageGridProps {
  onPreview: (page: PageItem) => void;
  /** Berkas PDF dijatuhkan ke panggung (jalur input tambahan). */
  onFiles: (files: File[]) => void;
  /** Buka pemilih berkas. */
  onPick: () => void;
}

function isFileDrag(event: { dataTransfer: DataTransfer | null }): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

/**
 * Panggung halaman (paritas `.stage` + `.pgrid` + `.addtile` paket desain).
 * Dropzone tampil saat kosong; saat terisi, ubin "Tambah PDF" menutup grid.
 * Seret berkas diterima di seluruh panggung sebagai jalur input tambahan.
 */
export function PageGrid({ onPreview, onFiles, onPick }: PageGridProps) {
  const { t } = useLocale();
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const selected = useWorkspace((state) => state.selected);
  const dragging = useRef<string | null>(null);
  const [fileOver, setFileOver] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const docMap = useMemo(() => new Map(docs.map((doc) => [doc.id, doc])), [docs]);

  /** Halaman yang dipengaruhi aksi kartu: seluruh pilihan bila kartu terpilih. */
  const targetsFor = (page: PageItem): string[] =>
    selectedSet.has(page.id) ? selected : [page.id];

  return (
    <section
      className="stage"
      aria-label={t("ws.stage.aria")}
      onDragEnter={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        setFileOver(true);
      }}
      onDragOver={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
      }}
      onDragLeave={(event) => {
        if (!isFileDrag(event)) return;
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFileOver(false);
        }
      }}
      onDrop={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        setFileOver(false);
        onFiles(Array.from(event.dataTransfer.files));
      }}
    >
      {pages.length === 0 ? (
        <WorkspaceDropzone over={fileOver} onPick={onPick} />
      ) : null}

      <ul className="pgrid">
        {pages.map((page, index) => {
          const ids = targetsFor(page);
          const rotation = ((page.rotation % 360) + 360) % 360;
          const isSelected = selectedSet.has(page.id);
          return (
            <li
              key={page.id}
              className={[
                "pc",
                isSelected ? "sel" : "",
                rotation !== 0 ? "rotd" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              draggable
              onDragStart={(event) => {
                dragging.current = page.id;
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", page.id);
              }}
              onDragEnd={() => {
                dragging.current = null;
              }}
              onDragOver={(event) => {
                if (isFileDrag(event)) return;
                event.preventDefault();
              }}
              onDrop={(event) => {
                if (isFileDrag(event)) return;
                event.preventDefault();
                const sourceId =
                  dragging.current ?? event.dataTransfer.getData("text/plain");
                if (!sourceId) return;
                const source = pages.find((item) => item.id === sourceId);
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
                selected={isSelected}
                onToggle={() => dispatch({ type: "select", ids: [page.id], mode: "toggle" })}
                onMove={(delta) => dispatch({ type: "move", ids, delta })}
                onRotate={(deg) => dispatch({ type: "rotate", ids, deg })}
                onDelete={() => dispatch({ type: "delete", ids })}
                onPreview={() => onPreview(page)}
                canMoveUp={index > 0}
                canMoveDown={index < pages.length - 1}
              />
            </li>
          );
        })}

        {pages.length > 0 ? (
          <li
            className={`addtile ${fileOver ? "over" : ""}`}
            role="button"
            tabIndex={0}
            onClick={onPick}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onPick();
              }
            }}
          >
            <span className="at-ic">
              <Plus size={20} />
            </span>
            <span>{t("ws.addTile")}</span>
          </li>
        ) : null}
      </ul>
    </section>
  );
}
