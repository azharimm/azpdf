import * as pdfjsLib from "pdfjs-dist";
import type { PDFWorker } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Worker PDF.js dipaketkan lokal (tanpa CDN) agar tetap jalan offline.
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

/**
 * Worker PDF.js yang bisa dimulai ulang (Phase 4 / guard resource).
 *
 * Bila worker macet atau kehabisan memori, `resetPdfWorker` menghancurkannya
 * agar panggilan berikutnya membuat worker baru — bukan halaman rusak permanen.
 */
let worker: PDFWorker | null = null;

export function getPdfWorker(): PDFWorker {
  if (!worker || worker.destroyed) {
    worker = new pdfjsLib.PDFWorker();
  }
  return worker;
}

export function resetPdfWorker(): void {
  try {
    worker?.destroy();
  } catch {
    // Sudah mati: tidak ada yang perlu dibersihkan.
  }
  worker = null;
}

export { pdfjsLib };
