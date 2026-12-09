import { useRef, useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import { dispatch, useWorkspace } from "../../../core/state/store";
import { Button } from "../../../ui/Button";
import { parseRange } from "../../extract/parseRange";

interface WorkspaceToolbarProps {
  onAddFiles: (files: File[]) => void;
  /** Reset workspace dari pemilik state (membatalkan impor + melepas cache). */
  onReset: () => void;
}

export function WorkspaceToolbar({ onAddFiles, onReset }: WorkspaceToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pages = useWorkspace((state) => state.pages);
  const selected = useWorkspace((state) => state.selected);
  const hasSelection = selected.length > 0;
  const hasContent = pages.length > 0;

  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeText, setRangeText] = useState("");
  const [rangeError, setRangeError] = useState<string | null>(null);

  const applyRange = () => {
    const result = parseRange(rangeText, pages.length);
    if (!result.ok) {
      setRangeError(result.detail);
      return;
    }
    setRangeError(null);
    const ids = result.indices.map((n) => pages[n - 1].id);
    dispatch({ type: "select", ids, mode: "replace" });
    setRangeOpen(false);
  };

  const resetWorkspace = () => {
    if (
      hasContent &&
      !window.confirm("Reset workspace? Perubahan yang belum diekspor akan hilang.")
    ) {
      return;
    }
    setRangeText("");
    setRangeError(null);
    onReset();
  };

  return (
    <div className="rounded-lg border border-line bg-card p-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) onAddFiles(files);
            event.target.value = "";
          }}
        />
        <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
          + Tambah PDF
        </Button>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => dispatch({ type: "select-all" })}
          disabled={!hasContent}
        >
          Pilih semua
        </Button>
        <Button
          size="sm"
          variant={rangeOpen ? "secondary" : "ghost"}
          onClick={() => {
            setRangeOpen((open) => !open);
            setRangeError(null);
          }}
          disabled={!hasContent}
          aria-expanded={rangeOpen}
        >
          Ekstrak rentang
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => dispatch({ type: "clear-selection" })}
          disabled={!hasSelection}
        >
          Bersihkan pilihan
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => dispatch({ type: "delete", ids: selected })}
          disabled={!hasSelection}
        >
          Hapus pilihan
        </Button>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Button
          size="sm"
          variant="secondary"
          icon={<RotateCcw size={15} />}
          onClick={() => dispatch({ type: "rotate", ids: selected, deg: -90 })}
          disabled={!hasSelection}
          aria-label="Putar pilihan 90 derajat berlawanan jarum jam"
        >
          −90°
        </Button>
        <Button
          size="sm"
          variant="secondary"
          icon={<RotateCw size={15} />}
          onClick={() => dispatch({ type: "rotate", ids: selected, deg: 90 })}
          disabled={!hasSelection}
          aria-label="Putar pilihan 90 derajat searah jarum jam"
        >
          +90°
        </Button>
        <span className="ml-auto font-mono text-[11px] tabular-nums text-ink-soft">
          {selected.length > 0 ? `${selected.length} dipilih` : "belum ada pilihan"}
        </span>
        <Button size="sm" variant="ghost" onClick={resetWorkspace} disabled={!hasContent}>
          Reset workspace
        </Button>
      </div>

      {rangeOpen ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <label htmlFor="range-input" className="text-xs text-ink-soft">
            Rentang halaman hasil
          </label>
          <input
            id="range-input"
            value={rangeText}
            onChange={(event) => setRangeText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") applyRange();
            }}
            placeholder="1-3, 5, 7-8"
            className="h-8 w-40 rounded-md border border-line bg-canvas px-2 font-mono text-xs tabular-nums text-ink"
          />
          <Button size="sm" variant="primary" onClick={applyRange}>
            Pilih
          </Button>
          {rangeError ? (
            <span role="alert" className="text-xs text-danger">
              {rangeError}
            </span>
          ) : (
            <span className="text-xs text-ink-soft">
              Angka mengikuti urutan saat ini.
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
