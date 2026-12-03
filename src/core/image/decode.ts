import type { DecodedImage, DecodedImageMime } from "./types";

/**
 * Dekode gambar di browser menjadi byte yang sudah dinormalisasi:
 * - Orientasi EXIF diterapkan (lewat `createImageBitmap`).
 * - Transparansi dikomposit ke latar putih.
 * - Dimensi dibatasi agar memori aman (batas final menyusul di Phase 4).
 */

const MAX_DIMENSION = 4096;

export type ImageDecodeErrorKind = "unsupported" | "corrupt" | "encode";

export class ImageDecodeError extends Error {
  readonly kind: ImageDecodeErrorKind;
  constructor(kind: ImageDecodeErrorKind, message: string) {
    super(message);
    this.name = "ImageDecodeError";
    this.kind = kind;
  }
}

function looksLikeJpeg(file: File): boolean {
  return file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name);
}

function looksLikePng(file: File): boolean {
  return file.type === "image/png" || /\.png$/i.test(file.name);
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export async function decodeImageFile(file: File): Promise<DecodedImage> {
  const jpeg = looksLikeJpeg(file);
  const png = looksLikePng(file);
  if (!jpeg && !png) {
    throw new ImageDecodeError("unsupported", "Hanya JPEG atau PNG yang didukung.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      throw new ImageDecodeError("corrupt", "Gambar tidak dapat dibaca atau rusak.");
    }
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  const scale = longest > MAX_DIMENSION ? MAX_DIMENSION / longest : 1;
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close?.();
    throw new ImageDecodeError("unsupported", "Canvas 2D tidak tersedia.");
  }

  // Latar putih lebih dulu: transparan PNG dikomposit ke putih, JPEG tetap
  // opak. Orientasi EXIF sudah diterapkan oleh createImageBitmap.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const mime: DecodedImageMime = png ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (value) =>
        value
          ? resolve(value)
          : reject(new ImageDecodeError("encode", "Gagal mengodekan gambar.")),
      mime,
      0.92,
    );
  });

  return {
    id: newId(),
    name: file.name,
    mime,
    bytes: await blob.arrayBuffer(),
    width,
    height,
  };
}
