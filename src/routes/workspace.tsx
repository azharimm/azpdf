import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpDown,
  FilePlus,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Scissors,
  TriangleAlert,
} from "lucide-react";
import { dispatch, useWorkspace, workspaceStore } from "../core/state/store";
import { normalizeRotation } from "../core/state/workspace";
import type { PageItem, SourceDoc } from "../core/state/types";
import { inspectPdf, PdfInspectError } from "../core/pdf/inspect";
import { clearThumbnails } from "../core/pdf/thumbs";
import {
  checkLimits,
  detectDeviceProfile,
  formatViolation,
} from "../core/limits";
import { JobCancelledError, LatestJob, throwIfCancelled } from "../core/jobs/latest";
import { useLocale, type MessageKey } from "../core/i18n";
import { ExportDialog } from "../features/export/ExportDialog";
import { ImageProject } from "../features/images/ImageProject";
import { PageGrid } from "../features/workspace/components/PageGrid";
import { PreviewModal } from "../features/workspace/components/PreviewModal";
import { WorkspaceToolbar } from "../features/workspace/components/WorkspaceToolbar";
import { WorkspaceTopBar } from "../features/workspace/components/WorkspaceTopBar";
import { Button } from "../ui/Button";
import { Progress } from "../ui/Progress";
import { Segmented } from "../ui/Segmented";
import { ThemeToggle } from "../ui/ThemeToggle";

interface WorkspaceSearch {
  aksi?: string;
}

const HINTS: Record<string, { icon: ReactNode; key: MessageKey }> = {
  gabung: { icon: <FilePlus size={18} />, key: "ws.hint.gabung" },
  ambil: { icon: <Scissors size={18} />, key: "ws.hint.ambil" },
  atur: { icon: <ArrowUpDown size={18} />, key: "ws.hint.atur" },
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
  const { t } = useLocale();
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
  const [importing, setImporting] = useState(false);
  const importJob = useRef(new LatestJob());
  const inputRef = useRef<HTMLInputElement>(null);

  // Batalkan impor berjalan saat layar dilepas.
  useEffect(() => () => importJob.current.cancel(), []);

  // Beranda mengarahkan "Gambar ke PDF" ke tab proyek gambar.
  useEffect(() => {
    if (aksi === "gambar") setMode("images");
  }, [aksi]);

  const handleAddFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const profile = detectDeviceProfile();
    const addedDocs: SourceDoc[] = [];
    const addedPages: PageItem[] = [];
    const errors: ImportError[] = [];
    const colorBase = workspaceStore.state.docs.length;
    let bytesSoFar = workspaceStore.state.docs.reduce((total, doc) => total + doc.sizeBytes, 0);
    let filesSoFar = workspaceStore.state.docs.length;
    let pagesSoFar = workspaceStore.state.pages.length;

    setImporting(true);
    try {
      const completed = await importJob.current.run(async (signal) => {
        for (const file of files) {
          throwIfCancelled(signal);
          try {
            const bytes = await file.arrayBuffer();
            throwIfCancelled(signal);
            const info = await inspectPdf(bytes);
            throwIfCancelled(signal);

            const violations = checkLimits(profile, {
              fileCount: filesSoFar + 1,
              pageCount: pagesSoFar + info.pageCount,
              totalBytes: bytesSoFar + file.size,
            });
            if (violations.length > 0) {
              errors.push({
                name: file.name,
                message: violations.map(formatViolation).join(" "),
              });
              continue;
            }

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
            bytesSoFar += file.size;
            filesSoFar += 1;
            pagesSoFar += info.pageCount;
          } catch (error) {
            if (error instanceof JobCancelledError) throw error;
            errors.push({
              name: file.name,
              message:
                error instanceof PdfInspectError ? error.message : "Gagal membaca file.",
            });
          }
        }
        return true;
      });

      // Dibatalkan/dikalahkan: JANGAN terapkan hasil basi (F14).
      if (!completed) return;
      if (addedDocs.length > 0) {
        dispatch({ type: "add-docs", docs: addedDocs, pages: addedPages });
      }
      setImportErrors(errors);
    } finally {
      setImporting(false);
    }
  };

  const cancelImport = () => {
    importJob.current.cancel();
    setImporting(false);
  };

  const resetWorkspace = () => {
    importJob.current.cancel();
    clearThumbnails();
    setPreviewId(null);
    setImportErrors([]);
    dispatch({ type: "reset" });
  };

  const openPicker = () => inputRef.current?.click();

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

  const hint = aksi ? HINTS[aksi] : undefined;

  return (
    <div className="ws min-h-screen bg-canvas">
      <WorkspaceTopBar onExport={() => setPdfExportOpen(true)} />

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          if (files.length > 0) handleAddFiles(files);
          event.target.value = "";
        }}
      />

      <div className="wwrap">
        <div className="wmode">
          <Segmented<ProjectMode>
            ariaLabel={t("ws.tabs.aria")}
            value={mode}
            onChange={setMode}
            options={[
              { value: "pdf", label: t("ws.tab.pdf"), icon: <FileText size={15} /> },
              { value: "images", label: t("ws.tab.image"), icon: <ImageIcon size={15} /> },
            ]}
          />
          <span className="show-md">
            <ThemeToggle />
          </span>
        </div>

        <main id="main">
          {mode === "pdf" ? (
            <section className="panel">
              {hint ? (
                <p className="hint">
                  {hint.icon}
                  <span>{t(hint.key)}</span>
                </p>
              ) : null}

              <WorkspaceToolbar onPick={openPicker} onReset={resetWorkspace} />

              {importing ? (
                <div className="importing">
                  <div className="imp-ic" aria-hidden="true">
                    <LoaderCircle size={20} />
                  </div>
                  <div className="imp-t">
                    <span role="status" aria-live="polite">
                      {t("ws.reading")}
                    </span>
                    <Progress />
                  </div>
                  <Button size="sm" variant="secondary" onClick={cancelImport}>
                    {t("ws.cancelImport")}
                  </Button>
                </div>
              ) : null}

              {importErrors.length > 0 ? (
                <div className="alert" role="alert">
                  <TriangleAlert size={18} aria-hidden="true" />
                  <ul>
                    {importErrors.map((error) => (
                      <li key={error.name}>
                        <b>{error.name}</b> — {error.message}
                      </li>
                    ))}
                  </ul>
                  <Button size="xs" variant="ghost" onClick={() => setImportErrors([])}>
                    Tutup
                  </Button>
                </div>
              ) : null}

              <p className="sr-only" aria-live="polite">
                {t("ws.srSelected", { n: selected.length })}
              </p>

              <PageGrid
                onPreview={(page) => setPreviewId(page.id)}
                onFiles={handleAddFiles}
                onPick={openPicker}
              />
            </section>
          ) : (
            <section className="panel">
              <ImageProject
                onExportReady={(imageDocs, imagePages) =>
                  setImageExport({ docs: imageDocs, pages: imagePages })
                }
              />
            </section>
          )}
        </main>
      </div>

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
