import { EncryptedPDFError, PDFDocument } from "pdf-lib";

export type InspectErrorKind = "encrypted" | "corrupt" | "unsupported";

export class PdfInspectError extends Error {
  readonly kind: InspectErrorKind;
  constructor(kind: InspectErrorKind, message: string) {
    super(message);
    this.name = "PdfInspectError";
    this.kind = kind;
  }
}

export interface PdfInspection {
  pageCount: number;
  /** Rotasi awal tiap halaman (derajat, 0–270) sesuai dokumen sumber. */
  pageRotations: number[];
}

function toAngles(angle: number): number {
  return ((Math.round(angle) % 360) + 360) % 360;
}

/**
 * Validasi & periksa PDF. Ekstensi file tidak dipakai sebagai validasi.
 * Terenkripsi ditolak spesifik; file rusak/tak didukung diberi alasan.
 */
export async function inspectPdf(bytes: ArrayBuffer): Promise<PdfInspection> {
  try {
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });
    const pages = doc.getPages();
    return {
      pageCount: pages.length,
      pageRotations: pages.map((page) => toAngles(page.getRotation().angle)),
    };
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      throw new PdfInspectError("encrypted", "PDF terenkripsi / berpassword");
    }
    const message = error instanceof Error ? error.message : "tidak diketahui";
    if (/encrypt/i.test(message)) {
      throw new PdfInspectError("encrypted", "PDF terenkripsi / berpassword");
    }
    throw new PdfInspectError("corrupt", "PDF tidak dapat dibaca atau rusak");
  }
}
