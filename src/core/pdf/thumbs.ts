import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import { getPdfWorker, pdfjsLib, resetPdfWorker } from "./pdfjs";
import { LruCache } from "./lru";

/**
 * Cache thumbnail + orkestrasi render.
 * - PDFDocumentProxy di-cache per dokumen agar tidak parse ulang.
 * - Thumbnail disimpan sebagai data URL, key = docId:sourcePageIndex.
 * - Cache dibatasi (LRU) dan render maks 2 paralel agar memori tidak melonjak
 *   (F02, guard resource Phase 4).
 * - Generasi (`generation`) membuang hasil render yang kedaluwarsa setelah
 *   reset — halaman dari workspace lama tidak boleh muncul kembali (F14).
 */

const MAX_CACHED_THUMBS = 60;
const MAX_CONCURRENT = 2;

interface DocEntry {
  task: PDFDocumentLoadingTask;
  doc: Promise<PDFDocumentProxy>;
}

const docCache = new Map<string, DocEntry>();
const cache = new LruCache<string>(MAX_CACHED_THUMBS);
const inflight = new Set<string>();
const listeners = new Set<() => void>();
const queue: Array<{ key: string; generation: number; task: () => Promise<string> }> = [];

let generation = 0;
let active = 0;

function emit(): void {
  for (const listener of listeners) listener();
}

function pump(): void {
  while (active < MAX_CONCURRENT && queue.length > 0) {
    const item = queue.shift()!;
    active += 1;
    item
      .task()
      .then((url) => {
        if (item.generation !== generation) return; // hasil kedaluwarsa
        cache.set(item.key, url);
      })
      .catch(() => {
        /* render gagal: biarkan tanpa thumbnail, card menampilkan placeholder */
      })
      .finally(() => {
        if (item.generation === generation) inflight.delete(item.key);
        active -= 1;
        emit();
        pump();
      });
  }
}

export function thumbKey(docId: string, sourcePageIndex: number): string {
  return `${docId}:${sourcePageIndex}`;
}

export function getThumb(key: string): string | null {
  return cache.get(key) ?? null;
}

export function subscribeThumbs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function requestThumb(key: string, task: () => Promise<string>): void {
  if (cache.has(key) || inflight.has(key)) return;
  inflight.add(key);
  queue.push({ key, generation, task });
  pump();
}

function loadDoc(bytes: ArrayBuffer): DocEntry {
  // Salin buffer: PDF.js memindahkan (detach) data ke worker-nya.
  const task = pdfjsLib.getDocument({
    data: new Uint8Array(bytes.slice(0)),
    worker: getPdfWorker(),
  });
  return { task, doc: task.promise };
}

function getDoc(docId: string, bytes: ArrayBuffer): DocEntry {
  const existing = docCache.get(docId);
  if (existing) return existing;

  const entry = loadDoc(bytes);
  entry.doc = entry.doc.catch(async () => {
    // Worker kemungkinan macet/OOM: hancurkan task, mulai ulang worker, coba sekali lagi.
    await entry.task.destroy().catch(() => {
      /* task sudah selesai/gagal */
    });
    resetPdfWorker();
    const retry = loadDoc(bytes);
    entry.task = retry.task;
    return retry.doc;
  });
  docCache.set(docId, entry);
  return entry;
}

/** Render satu halaman menjadi data URL JPEG. Rotasi awal tidak diterapkan di sini. */
export async function renderPageImage(
  docId: string,
  bytes: ArrayBuffer,
  sourcePageIndex: number,
  scale = 0.4,
): Promise<string> {
  const doc = await getDoc(docId, bytes).doc;
  const page = await doc.getPage(sourcePageIndex + 1);
  try {
    const viewport = page.getViewport({ scale, rotation: 0 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(viewport.width));
    canvas.height = Math.max(1, Math.ceil(viewport.height));
    if (!canvas.getContext("2d")) throw new Error("Canvas 2D tidak tersedia");
    await page.render({ canvas, viewport }).promise;
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    // Lepaskan resource halaman PDF.js segera (guard memori).
    page.cleanup();
  }
}

/** Bersihkan cache (dipakai saat reset agar memori dilepas). */
export function clearThumbnails(): void {
  generation += 1;
  for (const entry of docCache.values()) {
    void entry.task.destroy().catch(() => {
      /* dokumen gagal dimuat: tidak ada yang perlu dihancurkan */
    });
  }
  docCache.clear();
  cache.clear();
  inflight.clear();
  queue.length = 0;
  active = 0;
  emit();
}

export function removeThumbnailsForDocs(docIds: string[]): void {
  const prefixes = docIds.map((id) => `${id}:`);
  for (const key of [...cache.keys()]) {
    if (prefixes.some((p) => key.startsWith(p))) cache.delete(key);
  }
  emit();
}
