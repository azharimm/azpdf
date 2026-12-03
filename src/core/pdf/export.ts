import { PDFDocument, degrees } from "pdf-lib";
import type { PageItem, SourceDoc } from "../state/types";

const UNSAFE = /[\\/:*?"<>|\u0000-\u001f]/g;

/** Sanitasi nama file output (F11) — tanpa path traversal / karakter kontrol. */
export function sanitizeFileName(input: string): string {
  const cleaned = input
    .replace(UNSAFE, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  const base = cleaned.length > 0 ? cleaned : "azpdf-output";
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

/**
 * Bangun PDF hasil dari urutan `pages` (sumber kebenaran tunggal).
 * Hanya membaca byte sumber; dokumen sumber tidak pernah diubah.
 */
export async function buildPdf(
  docs: SourceDoc[],
  pages: PageItem[],
): Promise<Uint8Array> {
  const output = await PDFDocument.create();
  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const loaded = new Map<string, PDFDocument>();

  for (const item of pages) {
    const source = byId.get(item.sourceDocId);
    if (!source) continue;

    let sourceDoc = loaded.get(item.sourceDocId);
    if (!sourceDoc) {
      sourceDoc = await PDFDocument.load(source.bytes, {
        ignoreEncryption: true,
        updateMetadata: false,
      });
      loaded.set(item.sourceDocId, sourceDoc);
    }

    const [copied] = await output.copyPages(sourceDoc, [item.sourcePageIndex]);
    copied.setRotation(degrees(item.rotation));
    output.addPage(copied);
  }

  return output.save();
}

export type SaveOutcome = "saved" | "downloaded" | "cancelled";

interface FilePickerWindow {
  showSaveFilePicker?: (options: {
    suggestedName?: string;
    types?: Array<{ description?: string; accept: Record<string, string[]> }>;
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

/**
 * Simpan hasil. Bila File System Access API ada dan berhasil → "saved"
 * (status "Tersimpan"). Jika tidak → unduhan standar → "downloaded"
 * (status "PDF siap; unduhan dimulai").
 */
export async function savePdf(
  bytes: Uint8Array,
  fileName: string,
): Promise<SaveOutcome> {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const picker = (window as unknown as FilePickerWindow).showSaveFilePicker;

  if (typeof picker === "function") {
    try {
      const handle = await picker.call(window, {
        suggestedName: fileName,
        types: [{ description: "PDF", accept: { "application/pdf": [".pdf"] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return "saved";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
      // Gagal menulis (izin/lingkungan) → jatuh ke unduhan standar.
    }
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}
