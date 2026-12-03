/**
 * Model data workspace AzPDF.
 *
 * Prinsip (lihat DEV_PLAN bagian 5):
 * - `pages` adalah sumber kebenaran tunggal untuk urutan output. Preview dan
 *   ekspor membaca array yang sama, sehingga F05/F06/F08 selaras by-design.
 * - `PageItem.id` stabil dan bukan nomor tampil; nomor halaman = indeks + 1.
 * - Rotasi disimpan kelipatan 90 derajat, bukan matriks.
 */

export type DocId = string;
export type PageId = string;

export type Rotation = 0 | 90 | 180 | 270;

export interface SourceDoc {
  id: DocId;
  /** Nama tampil dokumen. Selalu dirender sebagai teks, bukan HTML. */
  name: string;
  pageCount: number;
  /** Ukuran file perkiraan; hanya untuk status, bukan validasi. */
  sizeBytes: number;
  /** Indeks warna chip asal dokumen (F04/F02). */
  colorIndex: number;
  /**
   * Byte asli file. Dipakai untuk render thumbnail dan ekspor. Tidak pernah
   * ditulis ulang (file sumber tidak ditimpa) dan tidak dikirim ke mana pun.
   */
  bytes: ArrayBuffer;
}

export interface PageItem {
  id: PageId;
  sourceDocId: DocId;
  /** Indeks 0-based di dalam dokumen sumber. */
  sourcePageIndex: number;
  rotation: Rotation;
}

export type WorkspaceStatus =
  | "empty"
  | "reading"
  | "loading-pages"
  | "ready"
  | "processing"
  | "ready-output"
  | "downloading"
  | "failed"
  | "cancelled";

export interface WorkspaceState {
  docs: SourceDoc[];
  pages: PageItem[];
  selected: PageId[];
  past: Snapshot[];
  future: Snapshot[];
  status: WorkspaceStatus;
}

export interface Snapshot {
  pages: PageItem[];
  selected: PageId[];
}
