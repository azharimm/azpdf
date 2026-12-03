import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { dispatch, useWorkspace, workspaceStore } from "../core/state/store";
import { normalizeRotation } from "../core/state/workspace";
import type { PageItem, SourceDoc } from "../core/state/types";
import { inspectPdf, PdfInspectError } from "../core/pdf/inspect";
import { ExportDialog } from "../features/export/ExportDialog";
import { PageGrid } from "../features/workspace/components/PageGrid";
import { PreviewModal } from "../features/workspace/components/PreviewModal";
import { WorkspaceToolbar } from "../features/workspace/components/WorkspaceToolbar";
import { WorkspaceTopBar } from "../features/workspace/components/WorkspaceTopBar";

interface WorkspaceSearch {
  aksi?: string;
}

const HINTS: Record<string, string> = {
  gabung: "Mode Gabung: tambahkan beberapa PDF ke workspace yang sama.",
  ambil: "Mode Ambil Halaman: pilih halaman, lalu susun rentang untuk diekspor.",
  atur: "Mode Atur Halaman: susun ulang, putar, dan hapus halaman.",
  gambar: "Mode Gambar ke PDF: panel gambar terpisah (menyusul di Phase 3).",
};

export const Route = createFileRoute("/workspace")({
  validateSearch: (search: Record<string, unknown>): WorkspaceSearch => ({
    aksi: typeof search.aksi === "string" ? search.aksi : undefined,
  }),
  component: WorkspaceScreen,
});

interface ImportError {
  name: string;
  message: string;
}

function newId(prefix: string): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${uuid}`;
}

function WorkspaceScreen() {
  const { aksi } = Route.useSearch();
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const selected = useWorkspace((state) => state.selected);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [importErrors, setImportErrors] = useState<ImportError[]>([]);

  const handleAddFiles = async (files: File[]) => {
    const addedDocs: SourceDoc[] = [];
    const addedPages: PageItem[] = [];
    const errors: ImportError[] = [];
    const colorBase = workspaceStore.state.docs.length;

    for (const file of files) {
      try {
        const bytes = await file.arrayBuffer();
        const info = await inspectPdf(bytes);
        const docId = newId("doc");
        addedDocs.push({
          id: docId,
          name: file.name,
          pageCount: info.pageCount,
          sizeBytes: file.size,
          colorIndex: colorBase + addedDocs.length,
          bytes,
        });
        for (let index = 0; index < info.pageCount; index++) {
          addedPages.push({
            id: newId("page"),
            sourceDocId: docId,
            sourcePageIndex: index,
            rotation: normalizeRotation(info.pageRotations[index] ?? 0),
          });
        }
      } catch (error) {
        errors.push({
          name: file.name,
          message:
            error instanceof PdfInspectError
              ? error.message
              : "Gagal membaca file.",
        });
      }
    }

    if (addedDocs.length > 0) {
      dispatch({ type: "add-docs", docs: addedDocs, pages: addedPages });
    }
    setImportErrors(errors);
  };

  const previewIndex = useMemo(
    () => pages.findIndex((page) => page.id === previewId),
    [pages, previewId],
  );
  const previewPage = previewIndex >= 0 ? pages[previewIndex] : null;
  const previewDoc = previewPage
    ? docs.find((doc) => doc.id === previewPage.sourceDocId)
    : undefined;

  return (
    <div className="min-h-screen bg-canvas">
      <WorkspaceTopBar onExport={() => setExportOpen(true)} />

      <main className="mx-auto max-w-6xl px-4 py-5">
        {aksi && HINTS[aksi] ? (
          <p className="mb-3 rounded-md border border-line bg-card px-3 py-2 text-sm text-ink-soft">
            {HINTS[aksi]}
          </p>
        ) : null}

        <WorkspaceToolbar onAddFiles={handleAddFiles} />

        {importErrors.length > 0 ? (
          <div
            role="alert"
            className="mt-3 rounded-md border border-danger/40 bg-card p-3 text-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <ul className="space-y-1">
                {importErrors.map((error) => (
                  <li key={error.name} className="text-danger">
                    <span className="font-medium">{error.name}</span> —{" "}
                    {error.message}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setImportErrors([])}
                className="text-xs text-ink-soft hover:text-ink"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : null}

        <p aria-live="polite" className="sr-only">
          {selected.length} halaman terpilih.
        </p>

        <section className="mt-4" aria-label="Halaman workspace">
          <PageGrid onPreview={(page) => setPreviewId(page.id)} />
        </section>
      </main>

      <PreviewModal
        open={previewPage !== null}
        page={previewPage}
        doc={previewDoc}
        number={previewIndex + 1}
        total={pages.length}
        onClose={() => setPreviewId(null)}
        onPrev={() => {
          if (previewIndex > 0) setPreviewId(pages[previewIndex - 1].id);
        }}
        onNext={() => {
          if (previewIndex >= 0 && previewIndex < pages.length - 1) {
            setPreviewId(pages[previewIndex + 1].id);
          }
        }}
      />

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        docs={docs}
        pages={pages}
      />
    </div>
  );
}
