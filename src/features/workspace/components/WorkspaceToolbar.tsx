import { dispatch, useWorkspace } from "../../../core/state/store";
import { Button } from "../../../ui/Button";

export function WorkspaceToolbar() {
  const pages = useWorkspace((state) => state.pages);
  const selected = useWorkspace((state) => state.selected);
  const hasSelection = selected.length > 0;
  const hasContent = pages.length > 0;

  const resetWorkspace = () => {
    const dirty = pages.length > 0;
    if (dirty && !window.confirm("Reset workspace? Perubahan yang belum diekspor akan hilang.")) {
      return;
    }
    dispatch({ type: "reset" });
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card p-2">
      <Button size="sm" variant="secondary" disabled title="Impor PDF tersedia di Phase 2">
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
        onClick={() => dispatch({ type: "rotate", ids: selected, deg: -90 })}
        disabled={!hasSelection}
        aria-label="Putar pilihan 90 derajat berlawanan jarum jam"
      >
        ⟲ −90°
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => dispatch({ type: "rotate", ids: selected, deg: 90 })}
        disabled={!hasSelection}
        aria-label="Putar pilihan 90 derajat searah jarum jam"
      >
        ⟳ +90°
      </Button>
      <span className="mx-auto" />
      <span className="font-mono text-[11px] tabular-nums text-ink-soft">
        {selected.length > 0 ? `${selected.length} dipilih` : "belum ada pilihan"}
      </span>
      <Button size="sm" variant="ghost" onClick={resetWorkspace} disabled={!hasContent}>
        Reset workspace
      </Button>
    </div>
  );
}
