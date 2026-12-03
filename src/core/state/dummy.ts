import type { PageItem, SourceDoc, WorkspaceState } from "./types";

/**
 * Data dummy untuk Phase 1 (fondasi UI). Belum ada pembacaan PDF sungguhan;
 * implementasi impor masuk di Phase 2. Dipakai agar grid, seleksi, undo/redo
 * dan toolbar bisa diuji sekarang.
 */

interface DummyDocSeed {
  name: string;
  pageCount: number;
  sizeBytes: number;
}

const SEEDS: DummyDocSeed[] = [
  { name: "CV_Azhari.pdf", pageCount: 4, sizeBytes: 820_000 },
  { name: "Portofolio_2026.pdf", pageCount: 3, sizeBytes: 1_450_000 },
  { name: "Scan_Dokumen.pdf", pageCount: 2, sizeBytes: 640_000 },
];

export function createDummyState(): WorkspaceState {
  const docs: SourceDoc[] = [];
  const pages: PageItem[] = [];

  SEEDS.forEach((seed, docIndex) => {
    const docId = `doc-${docIndex}`;
    docs.push({
      id: docId,
      name: seed.name,
      pageCount: seed.pageCount,
      sizeBytes: seed.sizeBytes,
      colorIndex: docIndex,
    });
    for (let page = 0; page < seed.pageCount; page++) {
      pages.push({
        id: `page-${docIndex}-${page}`,
        sourceDocId: docId,
        sourcePageIndex: page,
        rotation: 0,
      });
    }
  });

  return {
    docs,
    pages,
    selected: [],
    past: [],
    future: [],
    status: "ready",
  };
}
