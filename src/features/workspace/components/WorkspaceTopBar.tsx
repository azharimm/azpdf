import { dispatch, useWorkspace } from "../../../core/state/store";
import { formatBytes } from "../../../core/limits";
import { Button } from "../../../ui/Button";
import { Logo } from "../../../ui/Logo";
import { OfflineBadge } from "../../../ui/OfflineBadge";
import { ThemeToggle } from "../../../ui/ThemeToggle";

interface WorkspaceTopBarProps {
  onExport: () => void;
}

export function WorkspaceTopBar({ onExport }: WorkspaceTopBarProps) {
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const past = useWorkspace((state) => state.past);
  const future = useWorkspace((state) => state.future);
  const totalBytes = docs.reduce((sum, doc) => sum + doc.sizeBytes, 0);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-rail/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <a href="/" className="shrink-0" aria-label="Kembali ke beranda AzPDF">
          <Logo />
        </a>

        <span className="font-mono text-xs tabular-nums text-ink-soft">
          {docs.length} file • {pages.length} hal • {formatBytes(totalBytes)}
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <OfflineBadge className="hidden sm:inline-flex" />
          <ThemeToggle />

          <div className="flex items-center gap-1 rounded-md border border-line bg-card p-0.5">
            <button
              type="button"
              onClick={() => dispatch({ type: "undo" })}
              disabled={past.length === 0}
              aria-label={`Undo: urungkan perubahan (${past.length} langkah)`}
              className="h-7 rounded px-2 text-xs text-ink-soft hover:text-ink disabled:opacity-40"
            >
              <span aria-hidden="true">↩</span> Undo
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "redo" })}
              disabled={future.length === 0}
              aria-label={`Redo: ulangi perubahan (${future.length} langkah)`}
              className="h-7 rounded px-2 text-xs text-ink-soft hover:text-ink disabled:opacity-40"
            >
              Redo <span aria-hidden="true">↪</span>
            </button>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={onExport}
            disabled={pages.length === 0}
          >
            Ekspor PDF
          </Button>
        </div>
      </div>
    </header>
  );
}
