import { useEffect, useState } from "react";
import type { PageItem, SourceDoc } from "../../core/state/types";
import { dispatch } from "../../core/state/store";
import { buildPdf, sanitizeFileName, savePdf } from "../../core/pdf/export";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  docs: SourceDoc[];
  pages: PageItem[];
}

type Phase = "form" | "processing" | "done" | "error";

function defaultName(docs: SourceDoc[]): string {
  if (docs.length === 1) {
    const base = docs[0].name.replace(/\.pdf$/i, "");
    return sanitizeFileName(`${base}-rapi`);
  }
  return "azpdf-output.pdf";
}

export function ExportDialog({ open, onClose, docs, pages }: ExportDialogProps) {
  const [phase, setPhase] = useState<Phase>("form");
  const [fileName, setFileName] = useState("azpdf-output.pdf");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (open) {
      setPhase("form");
      setMessage("");
      setFileName(defaultName(docs));
    }
  }, [open, docs]);

  const run = async () => {
    setPhase("processing");
    setMessage("Memproses output…");
    dispatch({ type: "set-status", status: "processing" });
    try {
      const bytes = await buildPdf(docs, pages);
      const outcome = await savePdf(bytes, sanitizeFileName(fileName));
      if (outcome === "saved") {
        setMessage("Tersimpan");
        dispatch({ type: "set-status", status: "ready-output" });
      } else if (outcome === "downloaded") {
        setMessage("PDF siap; unduhan dimulai");
        dispatch({ type: "set-status", status: "downloading" });
      } else {
        setMessage("Ekspor dibatalkan.");
        dispatch({ type: "set-status", status: "cancelled" });
      }
      setPhase("done");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Ekspor gagal: ${error.message}`
          : "Ekspor gagal tanpa detail.",
      );
      dispatch({ type: "set-status", status: "failed" });
      setPhase("error");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Ekspor PDF">
      {phase === "form" ? (
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Nama file hasil</span>
            <input
              value={fileName}
              onChange={(event) => setFileName(event.target.value)}
              className="h-9 w-full rounded-md border border-line bg-canvas px-2 text-sm text-ink"
            />
          </label>
          <p className="font-mono text-xs tabular-nums text-ink-soft">
            {pages.length} halaman akan diekspor
          </p>
          <p className="rounded-md border border-line bg-rail p-2 text-xs text-ink-soft">
            Fitur interaktif, tanda tangan, atau formulir pada dokumen sumber
            mungkin tidak dipertahankan. AzPDF <strong>bukan</strong> alat
            sanitasi/redaction.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Batal
            </Button>
            <Button
              variant="primary"
              onClick={run}
              disabled={pages.length === 0 || fileName.trim().length === 0}
            >
              Ekspor
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p
            role="status"
            aria-live="polite"
            className={`rounded-md border p-2 text-sm ${
              phase === "error" ? "border-danger/40 text-danger" : "border-line text-ink"
            }`}
          >
            {message}
          </p>
          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
