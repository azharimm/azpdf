import type { PDFDocumentProxy } from "pdfjs-dist";
import { pdfjsLib } from "./pdfjs";

/**
 * Cache thumbnail + orkestrasi render.
 * - PDFDocumentProxy di-cache per dokumen agar tidak parse ulang.
 * - Thumbnail disimpan sebagai data URL, key = docId:sourcePageIndex.
 * - Render dibatasi agar memori tidak melonjak (F02, PRD batas perangkat).
 */

const docCache = new Map<string, Promise<PDFDocumentProxy>>();
const cache = new Map<string, string>();
const inflight = new Set<string>();
const listeners = new Set<() => void>();
const queue: Array<{ key: string; task: () => Promise<string> }> = [];

const MAX_CONCURRENT = 2;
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
      .then((url) => cache.set(item.key, url))
      .catch(() => {
        /* render gagal: biarkan tanpa thumbnail, card menampilkan placeholder */
      })
      .finally(() => {
        inflight.delete(item.key);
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
  queue.push({ key, task });
  pump();
}

function getDoc(docId: string, bytes: ArrayBuffer): Promise<PDFDocumentProxy> {
  let pending = docCache.get(docId);
  if (!pending) {
    // Salin buffer: PDF.js memindahkan (detach) data ke worker-nya.
    pending = pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
    docCache.set(docId, pending);
  }
  return pending;
}

/** Render satu halaman menjadi data URL JPEG. Rotasi awal tidak diterapkan di sini. */
export async function renderPageImage(
  docId: string,
  bytes: ArrayBuffer,
  sourcePageIndex: number,
  scale = 0.4,
): Promise<string> {
  const doc = await getDoc(docId, bytes);
  const page = await doc.getPage(sourcePageIndex + 1);
  const viewport = page.getViewport({ scale, rotation: 0 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  if (!canvas.getContext("2d")) throw new Error("Canvas 2D tidak tersedia");
  await page.render({ canvas, viewport }).promise;
  return canvas.toDataURL("image/jpeg", 0.72);
}

/** Bersihkan cache (dipakai saat reset agar memori dilepas). */
export function clearThumbnails(): void {
  docCache.clear();
  cache.clear();
  inflight.clear();
  queue.length = 0;
  active = 0;
  emit();
}

export function removeThumbnailsForDocs(docIds: string[]): void {
  const prefix = new Set(docIds.map((id) => `${id}:`));
  for (const key of [...cache.keys()]) {
    for (const p of prefix) {
      if (key.startsWith(p)) {
        cache.delete(key);
        break;
      }
    }
  }
  emit();
}
