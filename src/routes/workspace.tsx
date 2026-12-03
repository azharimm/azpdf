import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { dispatch, useWorkspace, workspaceStore } from "../core/state/store";
import { normalizeRotation } from "../core/state/workspace";
import type { PageItem, SourceDoc } from "../core/state/types";
import { inspectPdf, PdfInspectError } from "../core/pdf/inspect";
import { ExportDialog } from "../features/export/ExportDialog";
import { ImageProject } from "../features/images/ImageProject";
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

type ProjectMode = "pdf" | "images";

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
  const [mode, setMode] = useState<ProjectMode>(aksi === "gambar" ? "images" : "pdf");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [pdfExportOpen, setPdfExportOpen] = useState(false);
  const [imageExport, setImageExport] = useState<{
    docs: SourceDoc[];
    pages: PageItem[];
  } | null>(null);
  const [importErrors, setImportErrors] = useState<ImportError[]>([]);

  // Beranda mengarahkan "Gambar ke PDF" ke tab proyek gambar.
  useEffect(() => {
    if (aksi === "gambar") setMode("images");
  }, [aksi]);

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

  const exportTarget = imageExport ?? (pdfExportOpen ? { docs, pages } : null);
  const closeExport = () => {
    setPdfExportOpen(false);
    setImageExport(null);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <WorkspaceTopBar onExport={() => setPdfExportOpen(true)} />

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div
          role="tablist"
          aria-label="Mode proyek"
          className="inline-flex rounded-md border border-line bg-card p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "pdf"}
            onClick={() => setMode("pdf")}
            className={`h-8 rounded px-3 text-xs font-medium transition-colors ${
              mode === "pdf" ? "bg-accent text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            Proyek PDF
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "images"}
            onClick={() => setMode("images")}
            className={`h-8 rounded px-3 text-xs font-medium transition-colors ${
              mode === "images" ? "bg-accent text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            Proyek Gambar ke PDF
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {mode === "pdf" ? (
          <>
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
          </>
        ) : (
          <ImageProject
            onExportReady={(imageDocs, imagePages) =>
              setImageExport({ docs: imageDocs, pages: imagePages })
            }
          />
        )}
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
        open={exportTarget !== null}
        onClose={closeExport}
        docs={exportTarget?.docs ?? []}
        pages={exportTarget?.pages ?? []}
      />
    </div>
  );
}
