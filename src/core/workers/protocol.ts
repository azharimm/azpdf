import type { PageItem } from "../state/types";

/**
 * Kontrak pesan Web Worker (disiapkan, belum diaktifkan). Phase 2 merender
 * thumbnail lewat worker internal PDF.js dengan orkestrasi di utas utama;
 * kontrak ini disiapkan untuk memindahkan impor/ekspor ke worker khusus nanti.
 * Setiap job membawa `job: JobId`; orchestrator menyimpan peta
 * JobId -> controller dan mengabaikan hasil yang sudah kedaluwarsa setelah
 * pembatalan (F14).
 */

export type JobId = string;

export type WorkerRequest =
  | { kind: "import-pdf"; job: JobId; bytes: ArrayBuffer }
  | {
      kind: "render-page";
      job: JobId;
      bytes: ArrayBuffer;
      page: number;
      scale: number;
    }
  | { kind: "decode-image"; job: JobId; bytes: ArrayBuffer; mime: string }
  | {
      kind: "export";
      job: JobId;
      pages: PageItem[];
      /** Dokumen yang direferensikan `pages`, agar worker bisa memuat bytes. */
      docIds: string[];
      fileName: string;
    };

export type WorkerCancel = { kind: "cancel"; job: JobId };

export type WorkerInbound = WorkerRequest | WorkerCancel;

export type WorkerResponse =
  | { job: JobId; kind: "progress"; done: number; total: number; page?: number }
  | { job: JobId; kind: "done"; payload: unknown }
  | { job: JobId; kind: "error"; code: string; message: string }
  | { job: JobId; kind: "cancelled" };

export type WorkerErrorCode =
  | "encrypted"
  | "corrupt"
  | "unsupported"
  | "limit-exceeded"
  | "cancelled"
  | "unknown";
