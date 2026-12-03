/**
 * Perhitungan tata letak halaman "Gambar ke PDF" (Phase 3). Fungsi murni,
 * tanpa DOM, agar bisa diuji terpisah.
 *
 * Aturan:
 * - Mode "a4": halaman A4 (210 × 297 mm). Orientasi `auto` mengikuti rasio
 *   gambar; `portrait`/`landscape` memaksa. Gambar selalu dimuat penuh di
 *   dalam margin — TANPA crop (contain), lalu dipusatkan.
 * - Mode "image": halaman mengikuti dimensi gambar (96 DPI → 1 piksel = 0,75 pt),
 *   tanpa margin, gambar mengisi halaman penuh.
 * - Margin hanya berlaku pada halaman A4 (sesuai UI spec), dibatasi agar tidak
 *   pernah melebihi seperempat sisi terpendek.
 */

const MM_PER_INCH = 25.4;
export const PT_PER_MM = 72 / MM_PER_INCH;
export const A4_WIDTH_PT = 210 * PT_PER_MM;
export const A4_HEIGHT_PT = 297 * PT_PER_MM;
export const IMAGE_DPI = 96;
export const PX_TO_PT = 72 / IMAGE_DPI;

export type ImagePaper = "a4" | "image";
export type ImageOrientation = "auto" | "portrait" | "landscape";

export const IMAGE_MARGIN_OPTIONS_MM = [10, 0, 20] as const;
export type ImageMarginMm = (typeof IMAGE_MARGIN_OPTIONS_MM)[number];

export interface ImagePdfOptions {
  paper: ImagePaper;
  orientation: ImageOrientation;
  marginMm: number;
}

export interface ImagePagePlan {
  pageWidth: number;
  pageHeight: number;
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
}

export function planImagePage(
  imageWidth: number,
  imageHeight: number,
  options: ImagePdfOptions,
): ImagePagePlan {
  const width = Math.max(1, imageWidth);
  const height = Math.max(1, imageHeight);

  if (options.paper === "image") {
    const pageWidth = Math.max(1, width * PX_TO_PT);
    const pageHeight = Math.max(1, height * PX_TO_PT);
    return {
      pageWidth,
      pageHeight,
      drawX: 0,
      drawY: 0,
      drawWidth: pageWidth,
      drawHeight: pageHeight,
    };
  }

  const landscape =
    options.orientation === "auto" ? width > height : options.orientation === "landscape";
  const pageWidth = landscape ? A4_HEIGHT_PT : A4_WIDTH_PT;
  const pageHeight = landscape ? A4_WIDTH_PT : A4_HEIGHT_PT;

  const requested = Math.max(0, options.marginMm) * PT_PER_MM;
  const margin = Math.min(requested, Math.min(pageWidth, pageHeight) / 4);
  const boxWidth = Math.max(1, pageWidth - margin * 2);
  const boxHeight = Math.max(1, pageHeight - margin * 2);

  const scale = Math.min(boxWidth / width, boxHeight / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;

  return {
    pageWidth,
    pageHeight,
    drawX: (pageWidth - drawWidth) / 2,
    drawY: (pageHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}
