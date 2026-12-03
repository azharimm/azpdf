import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import type { PageItem, SourceDoc } from "../state/types";
import { buildPdf, sanitizeFileName } from "./export";

async function makeSource(
  name: string,
  pageCount: number,
  size: [number, number] = [300, 400],
): Promise<SourceDoc> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage(size);
    page.drawText(`${name} ${i + 1}`, { x: 20, y: size[1] - 40, size: 18, font });
  }
  const bytes = (await doc.save()).slice().buffer as ArrayBuffer;
  return { id: name, name: `${name}.pdf`, pageCount, sizeBytes: bytes.byteLength, colorIndex: 0, bytes };
}

describe("sanitizeFileName", () => {
  it("membuang path traversal dan menambahkan ekstensi .pdf", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe(".._.._etc_passwd.pdf");
    expect(sanitizeFileName("hasil rapi")).toBe("hasil rapi.pdf");
    expect(sanitizeFileName("SUDAH.PDF")).toBe("SUDAH.PDF");
  });

  it("memberi nama default saat kosong", () => {
    expect(sanitizeFileName("   ")).toBe("azpdf-output.pdf");
  });
});

describe("buildPdf", () => {
  it("menghormati urutan `pages` (ukuran halaman berbeda membuktikan asalnya)", async () => {
    const alpha = await makeSource("alpha", 3, [300, 400]);
    const beta = await makeSource("beta", 1, [500, 600]);
    const pages: PageItem[] = [
      { id: "p1", sourceDocId: "beta", sourcePageIndex: 0, rotation: 90 },
      { id: "p2", sourceDocId: "alpha", sourcePageIndex: 2, rotation: 180 },
      { id: "p3", sourceDocId: "alpha", sourcePageIndex: 0, rotation: 0 },
    ];

    const bytes = await buildPdf([alpha, beta], pages);
    expect(bytes.byteLength).toBeGreaterThan(0);

    const output = await PDFDocument.load(bytes);
    expect(output.getPageCount()).toBe(3);
    expect(output.getPage(0).getRotation().angle).toBe(90);
    expect(output.getPage(1).getRotation().angle).toBe(180);
    expect(output.getPage(2).getRotation().angle).toBe(0);

    // Halaman 0 berasal dari beta (500x600), halaman 2 dari alpha (300x400).
    expect(output.getPage(0).getWidth()).toBe(500);
    expect(output.getPage(0).getHeight()).toBe(600);
    expect(output.getPage(2).getWidth()).toBe(300);
    expect(output.getPage(2).getHeight()).toBe(400);
  });

  it("hanya mengeluarkan halaman yang ada di `pages`", async () => {
    const alpha = await makeSource("alpha", 4);
    const pages: PageItem[] = [
      { id: "p1", sourceDocId: "alpha", sourcePageIndex: 1, rotation: 0 },
    ];
    const output = await PDFDocument.load(await buildPdf([alpha], pages));
    expect(output.getPageCount()).toBe(1);
  });
});
