import { FileDown, Redo2, Undo2 } from "lucide-react";
import { dispatch, useWorkspace } from "../../../core/state/store";
import { formatBytes } from "../../../core/limits";
import { useLocale } from "../../../core/i18n";
import { Button } from "../../../ui/Button";
import { LanguageSwitch } from "../../../ui/LanguageSwitch";
import { Logo } from "../../../ui/Logo";
import { OfflineBadge } from "../../../ui/OfflineBadge";
import { ThemeToggle } from "../../../ui/ThemeToggle";

interface WorkspaceTopBarProps {
  onExport: () => void;
}

/**
 * Topbar workspace (paritas `.wtop` paket desain): brand, statistik live,
 * badge offline + tema (disembunyikan di layar sempit, tema pindah ke baris
 * tab), grup Undo/Redo dengan hitungan langkah, dan tombol ekspor.
 */
export function WorkspaceTopBar({ onExport }: WorkspaceTopBarProps) {
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const past = useWorkspace((state) => state.past);
  const future = useWorkspace((state) => state.future);
  const { t } = useLocale();
  const totalBytes = docs.reduce((sum, doc) => sum + doc.sizeBytes, 0);
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  return (
    <header className="wtop nav scrolled">
      <div className="wtop-in">
        <a className="brand" href="/" aria-label={t("ws.brand.aria")}>
          <Logo withWordmark={false} />
          <span className="brand-name">AzPDF</span>
        </a>

        <span className="mono wstats" aria-live="polite">
          {t("ws.stats", {
            files: docs.length,
            pages: pages.length,
            size: formatBytes(totalBytes),
          })}
        </span>

        <div className="wtop-r">
          <span className="hide-md">
            <OfflineBadge />
          </span>
          <span className="hide-md">
            <LanguageSwitch />
          </span>
          <span className="hide-md">
            <ThemeToggle />
          </span>

          <div className="ur" role="group">
            <button
              type="button"
              className="urb"
              onClick={() => dispatch({ type: "undo" })}
              disabled={!canUndo}
              aria-label={t("ws.undoAria", { n: past.length })}
            >
              <Undo2 aria-hidden="true" />
              <span>{t("common.undo")}</span>
              <b
                className={`mono ucount ${canUndo ? "on" : ""}`}
                data-count={canUndo ? past.length : undefined}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className="urb"
              onClick={() => dispatch({ type: "redo" })}
              disabled={!canRedo}
              aria-label={t("ws.redoAria", { n: future.length })}
            >
              <span>{t("common.redo")}</span>
              <Redo2 aria-hidden="true" />
            </button>
          </div>

          <Button
            className="w-export"
            variant="primary"
            size="sm"
            icon={<FileDown size={15} />}
            onClick={onExport}
            disabled={pages.length === 0}
            aria-label={t("ws.export")}
          >
            <span className="lbl">{t("ws.export")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
