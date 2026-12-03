import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { buildImagePdf } from "./build";
import { A4_HEIGHT_PT, PX_TO_PT, type ImagePdfOptions } from "./layout";
import type { DecodedImage } from "./types";

// Fixture 2×2 px yang valid (dibuat di browser, ditempel sebagai base64 agar
// pengujian mandiri tanpa berkas biner).
const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAF0lEQVR4AWL6DwTGaWf+M5mkn2UAAQAAAAD//xKm1fUAAAAGSURBVAMAYWIHzdQ/zIwAAAAASUVORK5CYII=";
const JPEG_BASE64 =
  "/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAaEAADAQADAAAAAAAAAAAAAAABAgMABBEx/8QAFQEBAQAAAAAAAAAAAAAAAAAABgf/xAAYEQADAQEAAAAAAAAAAAAAAAAAAQIxMv/aAAwDAQACEQMRAD8Amr1pyLUtej1tRi7u7FmZieyST6TmZqFHKDNaz//Z";

function decodeBase64(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function image(
  id: string,
  mime: DecodedImage["mime"],
  width: number,
  height: number,
): DecodedImage {
  return {
    id,
    name: `${id}.${mime === "image/png" ? "png" : "jpg"}`,
    mime,
    bytes: decodeBase64(mime === "image/png" ? PNG_BASE64 : JPEG_BASE64),
    width,
    height,
  };
}

const A4_AUTO: ImagePdfOptions = { paper: "a4", orientation: "auto", marginMm: 10 };

describe("buildImagePdf", () => {
  it("membuat satu halaman per gambar (PNG & JPEG)", async () => {
    const bytes = await buildImagePdf(
      [image("a", "image/png", 200, 100), image("b", "image/jpeg", 100, 200)],
      A4_AUTO,
    );
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
    // Gambar lebar → A4 lanskap; gambar tinggi → A4 potret.
    expect(doc.getPage(0).getWidth()).toBeCloseTo(A4_HEIGHT_PT, 3);
    expect(doc.getPage(1).getHeight()).toBeCloseTo(A4_HEIGHT_PT, 3);
  });

  it("mode ikuti dimensi memberi halaman seukuran gambar (96 DPI)", async () => {
    const bytes = await buildImagePdf([image("a", "image/png", 400, 200)], {
      paper: "image",
      orientation: "auto",
      marginMm: 10,
    });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPage(0).getWidth()).toBeCloseTo(400 * PX_TO_PT, 3);
    expect(doc.getPage(0).getHeight()).toBeCloseTo(200 * PX_TO_PT, 3);
  });

  it("menolak daftar gambar kosong", async () => {
    await expect(buildImagePdf([], A4_AUTO)).rejects.toThrow();
  });
});
