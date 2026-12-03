import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { createDummyState } from "../core/state/dummy";
import { replaceWorkspace, useWorkspace, workspaceStore } from "../core/state/store";
import { PageGrid } from "../features/workspace/components/PageGrid";
import { PreviewModal } from "../features/workspace/components/PreviewModal";
import { WorkspaceToolbar } from "../features/workspace/components/WorkspaceToolbar";
import { WorkspaceTopBar } from "../features/workspace/components/WorkspaceTopBar";
import { Modal } from "../ui/Modal";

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

let demoLoaded = false;

function WorkspaceScreen() {
  const { aksi } = Route.useSearch();
  const pages = useWorkspace((state) => state.pages);
  const docs = useWorkspace((state) => state.docs);
  const selected = useWorkspace((state) => state.selected);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    if (demoLoaded) return;
    demoLoaded = true;
    if (
      workspaceStore.state.pages.length === 0 &&
      workspaceStore.state.docs.length === 0
    ) {
      replaceWorkspace(createDummyState());
    }
  }, []);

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

        <WorkspaceToolbar />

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

      <Modal open={exportOpen} onClose={() => setExportOpen(false)} title="Ekspor PDF">
        <p className="text-sm text-ink-soft">
          Ekspor akan menulis salinan PDF baru (tanpa menimpa file sumber) dan
          membedakan status <strong>“PDF siap; unduhan dimulai”</strong> dari{" "}
          <strong>“Tersimpan”</strong>. Fitur ini diimplementasikan di Phase 2 —
          saat ini workspace hanya berisi data contoh.
        </p>
        <p className="mt-3 font-mono text-xs tabular-nums text-ink-soft">
          {pages.length} halaman siap diekspor
        </p>
      </Modal>
    </div>
  );
}
