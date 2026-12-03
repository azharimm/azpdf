import { PDFDocument } from "pdf-lib";
import type { DecodedImage } from "./types";
import { planImagePage, type ImagePdfOptions } from "./layout";

/**
 * Bangun PDF dari daftar gambar yang sudah dinormalisasi.
 * Satu gambar menjadi satu halaman; urutan mengikuti array.
 */
export async function buildImagePdf(
  images: DecodedImage[],
  options: ImagePdfOptions,
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error("Tidak ada gambar untuk diproses.");
  }

  const document = await PDFDocument.create();

  for (const image of images) {
    const plan = planImagePage(image.width, image.height, options);
    const page = document.addPage([plan.pageWidth, plan.pageHeight]);
    const embedded =
      image.mime === "image/png"
        ? await document.embedPng(image.bytes)
        : await document.embedJpg(image.bytes);
    page.drawImage(embedded, {
      x: plan.drawX,
      y: plan.drawY,
      width: plan.drawWidth,
      height: plan.drawHeight,
    });
  }

  return document.save();
}
