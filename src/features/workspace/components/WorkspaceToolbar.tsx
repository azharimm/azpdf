import { useEffect, useState } from "react";
import {
  Eraser,
  ListChecks,
  Plus,
  RotateCcw,
  RotateCw,
  Scissors,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { dispatch, useWorkspace } from "../../../core/state/store";
import { useLocale } from "../../../core/i18n";
import { Button } from "../../../ui/Button";
import { parseRange } from "../../extract/parseRange";

interface WorkspaceToolbarProps {
  /** Buka pemilih berkas (input di route, dipakai bersama dropzone/addtile). */
  onPick: () => void;
  /** Minta konfirmasi reset workspace (membuka dialog konfirmasi). */
  onRequestReset: () => void;
  /** Hapus halaman terpilih + tampilkan toast Undo. */
  onDelete: (ids: string[]) => void;
}

/**
 * Toolbar workspace (paritas `.toolbar` paket desain): aksi massal, putar
 * pilihan, hitungan pilihan, reset, plus panel rentang yang meluncur. Tombol
 * "Tambah PDF" tetap ada berdampingan dengan dropzone.
 */
export function WorkspaceToolbar({
  onPick,
  onRequestReset,
  onDelete,
}: WorkspaceToolbarProps) {
  const pages = useWorkspace((state) => state.pages);
  const selected = useWorkspace((state) => state.selected);
  const { t } = useLocale();
  const hasSelection = selected.length > 0;
  const hasContent = pages.length > 0;

  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeText, setRangeText] = useState("");
  const [rangeError, setRangeError] = useState<string | null>(null);

  useEffect(() => {
    if (pages.length === 0) {
      setRangeOpen(false);
      setRangeText("");
      setRangeError(null);
    }
  }, [pages.length]);

  const applyRange = () => {
    const result = parseRange(rangeText, pages.length);
    if (!result.ok) {
      const token = result.offending ?? "";
      switch (result.reason) {
        case "empty":
          setRangeError(t("ws.range.err.empty"));
          break;
        case "reversed":
          setRangeError(t("ws.range.err.reversed", { token }));
          break;
        case "out-of-range":
          setRangeError(
            t(token.includes("-") ? "ws.range.err.rangeOut" : "ws.range.err.pageOut", {
              token,
              max: pages.length,
            }),
          );
          break;
        case "syntax":
          setRangeError(t("ws.range.err.syntax", { token }));
          break;
      }
      return;
    }
    setRangeError(null);
    const ids = result.indices.map((n) => pages[n - 1].id);
    dispatch({ type: "select", ids, mode: "replace" });
    setRangeOpen(false);
  };

  return (
    <div>
      <div className="toolbar">
        <div className="tb-scroll">
          <Button
            size="sm"
            variant="secondary"
            icon={<Plus size={15} />}
            onClick={onPick}
          >
            {t("ws.addPdf")}
          </Button>
          <i className="sep" aria-hidden="true" />
          <Button
            size="sm"
            variant="ghost"
            icon={<ListChecks size={15} />}
            onClick={() => dispatch({ type: "select-all" })}
            disabled={!hasContent}
          >
            {t("ws.selectAll")}
          </Button>
          <Button
            size="sm"
            variant={rangeOpen ? "on" : "ghost"}
            icon={<Scissors size={15} />}
            onClick={() => {
              setRangeOpen((open) => !open);
              setRangeError(null);
            }}
            disabled={!hasContent}
            aria-expanded={rangeOpen}
          >
            {t("ws.extract")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Eraser size={15} />}
            onClick={() => dispatch({ type: "clear-selection" })}
            disabled={!hasSelection}
          >
            {t("ws.clearSelection")}
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 size={15} />}
            onClick={() => onDelete(selected)}
            disabled={!hasSelection}
          >
            {t("ws.deleteSelection")}
          </Button>
          <i className="sep" aria-hidden="true" />
          <Button
            size="sm"
            variant="secondary"
            icon={<RotateCcw size={15} />}
            onClick={() => dispatch({ type: "rotate", ids: selected, deg: -90 })}
            disabled={!hasSelection}
            aria-label={t("ws.rotateCcw")}
          >
            −90°
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={<RotateCw size={15} />}
            onClick={() => dispatch({ type: "rotate", ids: selected, deg: 90 })}
            disabled={!hasSelection}
            aria-label={t("ws.rotateCw")}
          >
            +90°
          </Button>
        </div>

        <span className={`mono selcount ${hasSelection ? "on" : ""}`}>
          {hasSelection ? t("ws.selCount", { n: selected.length }) : t("ws.selNone")}
        </span>
        <Button size="sm" variant="ghost" onClick={onRequestReset} disabled={!hasContent}>
          {t("ws.reset")}
        </Button>
      </div>

      <div className={`rangebox ${rangeOpen ? "open" : ""}`} inert={!rangeOpen}>
        <div>
          <div className="rangebox-in">
            <label htmlFor="range-input">{t("ws.range.label")}</label>
            <input
              id="range-input"
              className={`input mono ${rangeError ? "err" : ""}`}
              value={rangeText}
              onChange={(event) => {
                setRangeText(event.target.value);
                if (rangeError) setRangeError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyRange();
              }}
              tabIndex={rangeOpen ? 0 : -1}
              placeholder="1-3, 5, 7-8"
              autoComplete="off"
              spellCheck={false}
            />
            <Button size="sm" variant="primary" onClick={applyRange}>
              {t("ws.range.apply")}
            </Button>
            {rangeError ? (
              <span className="rmsg err" role="alert">
                <TriangleAlert size={14} aria-hidden="true" />
                {rangeError}
              </span>
            ) : (
              <span className="rmsg">{t("ws.range.hint")}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
