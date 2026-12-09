import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpDown,
  FilePlus,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Scissors,
  Trash2,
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
import { DragoverOverlay } from "../features/workspace/components/DragoverOverlay";
import { PageGrid } from "../features/workspace/components/PageGrid";
import { PreviewModal } from "../features/workspace/components/PreviewModal";
import { ResetConfirmModal } from "../features/workspace/components/ResetConfirmModal";
import { SelectionBar } from "../features/workspace/components/SelectionBar";
import { WorkspaceToolbar } from "../features/workspace/components/WorkspaceToolbar";
import { WorkspaceTopBar } from "../features/workspace/components/WorkspaceTopBar";
import { Button } from "../ui/Button";
import { LanguageSwitch } from "../ui/LanguageSwitch";
import { Progress } from "../ui/Progress";
import { Segmented } from "../ui/Segmented";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useToast } from "../ui/Toaster";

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
  const toast = useToast();
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const selected = useWorkspace((state) => state.selected);
  const [mode, setMode] = useState<ProjectMode>(aksi === "gambar" ? "images" : "pdf");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [windowFileOver, setWindowFileOver] = useState(false);
  const [pdfExportOpen, setPdfExportOpen] = useState(false);
  const [imageExport, setImageExport] = useState<{
    docs: SourceDoc[];
    pages: PageItem[];
    defaultName: string;
  } | null>(null);
  const [importErrors, setImportErrors] = useState<ImportError[]>([]);
  const [importing, setImporting] = useState(false);
  const importJob = useRef(new LatestJob());
  const dragDepth = useRef(0);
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
                message: violations.map((violation) => formatViolation(violation, t)).join(" "),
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
                error instanceof PdfInspectError
                  ? t(`err.pdf.${error.kind}`)
                  : t("err.pdf.read"),
            });
          }
        }
        return true;
      });

      // Dibatalkan/dikalahkan: JANGAN terapkan hasil basi (F14).
      if (!completed) return;
      if (addedDocs.length > 0) {
        dispatch({ type: "add-docs", docs: addedDocs, pages: addedPages });
        toast(t("ws.toast.added", { n: addedPages.length }), {
          icon: <FilePlus size={18} />,
        });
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

  const deletePages = (ids: string[]) => {
    if (ids.length === 0) return;
    dispatch({ type: "delete", ids });
    toast(t("ws.toast.deleted", { n: ids.length }), {
      icon: <Trash2 size={18} />,
      action: t("common.undo"),
      onAction: () => dispatch({ type: "undo" }),
    });
  };

  const resetWorkspace = () => {
    importJob.current.cancel();
    clearThumbnails();
    setPreviewId(null);
    setResetOpen(false);
    setImportErrors([]);
    dispatch({ type: "reset" });
  };

  const openPicker = () => inputRef.current?.click();

  const previewIndex = useMemo(
    () => pages.findIndex((page) => page.id === previewId),
    [pages, previewId],
  );

  const exportTarget = imageExport ?? (pdfExportOpen ? { docs, pages } : null);
  const closeExport = () => {
    setPdfExportOpen(false);
    setImageExport(null);
  };

  const hasOpenModal = previewIndex >= 0 || exportTarget !== null || resetOpen;

  // Seret-lepas berkas di seluruh jendela untuk mode PDF.
  useEffect(() => {
    if (mode !== "pdf") {
      dragDepth.current = 0;
      setWindowFileOver(false);
      return;
    }
    const isFileEvent = (event: DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes("Files");

    const onDragEnter = (event: DragEvent) => {
      if (!isFileEvent(event) || hasOpenModal) return;
      event.preventDefault();
      dragDepth.current += 1;
      setWindowFileOver(true);
    };
    const onDragOver = (event: DragEvent) => {
      if (!isFileEvent(event) || hasOpenModal) return;
      event.preventDefault();
    };
    const onDragLeave = (event: DragEvent) => {
      if (!isFileEvent(event)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setWindowFileOver(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!isFileEvent(event)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setWindowFileOver(false);
      if (hasOpenModal) return;
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (files.length > 0) void handleAddFiles(files);
    };
    const onBlur = () => {
      dragDepth.current = 0;
      setWindowFileOver(false);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
      window.removeEventListener("blur", onBlur);
    };
  }, [mode, hasOpenModal]);

  // Pintasan keyboard Cmd/Ctrl+Z (Undo) & Cmd/Ctrl+Shift+Z (Redo).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (mode !== "pdf" || hasOpenModal) return;
      const target = event.target as HTMLElement | null;
      if (target && target.matches("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        dispatch({ type: event.shiftKey ? "redo" : "undo" });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mode, hasOpenModal]);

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
        <main id="main">
          <h1 className="sr-only">{t("ws.srTitle")}</h1>
          <div className="wmode">
            <Segmented<ProjectMode>
              ariaLabel={t("ws.tabs.aria")}
              value={mode}
              onChange={setMode}
              idPrefix="ws-mode"
              panelIds={{ pdf: "ws-panel-pdf", images: "ws-panel-images" }}
              options={[
                { value: "pdf", label: t("ws.tab.pdf"), icon: <FileText size={15} /> },
                { value: "images", label: t("ws.tab.image"), icon: <ImageIcon size={15} /> },
              ]}
            />
            <span className="show-md items-center gap-2">
              <LanguageSwitch />
              <ThemeToggle />
            </span>
          </div>

          <section
            id="ws-panel-pdf"
            role="tabpanel"
            aria-labelledby="ws-mode-tab-pdf"
            className="panel"
            hidden={mode !== "pdf"}
          >
            {hint ? (
              <p className="hint">
                {hint.icon}
                <span>{t(hint.key)}</span>
              </p>
            ) : null}

            <WorkspaceToolbar
              onPick={openPicker}
              onRequestReset={() => {
                if (pages.length > 0) setResetOpen(true);
              }}
              onDelete={deletePages}
            />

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
                  {t("common.close")}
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
              onDelete={deletePages}
              externalFileOver={windowFileOver && pages.length === 0}
              onClearExternalDrag={() => {
                dragDepth.current = 0;
                setWindowFileOver(false);
              }}
            />
            <SelectionBar
              count={selected.length}
              visible={selected.length > 0 && mode === "pdf"}
              onRotateLeft={() => dispatch({ type: "rotate", ids: selected, deg: -90 })}
              onRotateRight={() => dispatch({ type: "rotate", ids: selected, deg: 90 })}
              onDelete={() => deletePages(selected)}
              onClear={() => dispatch({ type: "clear-selection" })}
            />
          </section>

          <section
            id="ws-panel-images"
            role="tabpanel"
            aria-labelledby="ws-mode-tab-images"
            className="panel"
            hidden={mode !== "images"}
          >
            <ImageProject
              active={mode === "images"}
              modalOpen={hasOpenModal}
              onExportReady={(imageDocs, imagePages, defaultName) =>
                setImageExport({ docs: imageDocs, pages: imagePages, defaultName })
              }
            />
          </section>
        </main>
      </div>

      <DragoverOverlay
        open={windowFileOver && mode === "pdf" && pages.length > 0 && !hasOpenModal}
        label={t("ws.drop.over")}
      />

      <PreviewModal
        open={previewIndex >= 0}
        pages={pages}
        docs={docs}
        currentIndex={previewIndex}
        onSelectIndex={(idx) => {
          const target = pages[idx];
          if (target) setPreviewId(target.id);
        }}
        onClose={() => setPreviewId(null)}
      />

      <ExportDialog
        open={exportTarget !== null}
        onClose={closeExport}
        docs={exportTarget?.docs ?? []}
        pages={exportTarget?.pages ?? []}
        defaultFileName={imageExport?.defaultName}
      />

      <ResetConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetWorkspace}
      />
    </div>
  );
}
