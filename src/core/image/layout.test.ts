import { describe, expect, it } from "vitest";
import {
  A4_HEIGHT_PT,
  A4_WIDTH_PT,
  PT_PER_MM,
  planImagePage,
  type ImagePdfOptions,
} from "./layout";

const A4_PORTRAIT = { paper: "a4", orientation: "portrait", marginMm: 10 } as const;
const A4_AUTO: ImagePdfOptions = { paper: "a4", orientation: "auto", marginMm: 10 };
const IMAGE_MODE: ImagePdfOptions = { paper: "image", orientation: "auto", marginMm: 10 };

describe("planImagePage — mode A4", () => {
  it("memberi halaman A4 potret", () => {
    const plan = planImagePage(800, 1200, A4_PORTRAIT);
    expect(plan.pageWidth).toBeCloseTo(A4_WIDTH_PT, 4);
    expect(plan.pageHeight).toBeCloseTo(A4_HEIGHT_PT, 4);
  });

  it("orientasi auto mengikuti rasio gambar", () => {
    const portrait = planImagePage(800, 1200, A4_AUTO);
    expect(portrait.pageHeight).toBeGreaterThan(portrait.pageWidth);

    const landscape = planImagePage(1200, 800, A4_AUTO);
    expect(landscape.pageWidth).toBeGreaterThan(landscape.pageHeight);
    expect(landscape.pageWidth).toBeCloseTo(A4_HEIGHT_PT, 4);
    expect(landscape.pageHeight).toBeCloseTo(A4_WIDTH_PT, 4);
  });

  it("orientasi eksplisit menimpa rasio gambar", () => {
    const forcedLandscape = planImagePage(800, 1200, {
      paper: "a4",
      orientation: "landscape",
      marginMm: 10,
    });
    expect(forcedLandscape.pageWidth).toBeGreaterThan(forcedLandscape.pageHeight);
  });

  it("memuat gambar penuh (contain) dan tidak melebihi kotak margin", () => {
    const margin = 10 * PT_PER_MM;
    const plan = planImagePage(800, 1200, A4_AUTO);
    const boxWidth = A4_WIDTH_PT - margin * 2;
    const boxHeight = A4_HEIGHT_PT - margin * 2;

    expect(plan.drawWidth).toBeLessThanOrEqual(boxWidth + 1e-6);
    expect(plan.drawHeight).toBeLessThanOrEqual(boxHeight + 1e-6);
    expect(Math.max(plan.drawWidth, plan.drawHeight)).toBeCloseTo(
      Math.max(boxWidth, boxHeight),
      4,
    );
    // Dipusatkan di dalam halaman.
    expect(plan.drawX).toBeCloseTo((A4_WIDTH_PT - plan.drawWidth) / 2, 6);
    expect(plan.drawY).toBeCloseTo((A4_HEIGHT_PT - plan.drawHeight) / 2, 6);
  });

  it("margin 0 mm memakai seluruh halaman", () => {
    const plan = planImagePage(800, 1200, { paper: "a4", orientation: "portrait", marginMm: 0 });
    // Rasio gambar lebih tinggi dari A4, jadi sisi tinggi pas ke halaman.
    expect(plan.drawHeight).toBeCloseTo(A4_HEIGHT_PT, 4);
    expect(plan.drawWidth).toBeCloseTo(A4_HEIGHT_PT * (800 / 1200), 4);
  });

  it("membatasi margin agar kotak tetap positif pada rasio ekstrem", () => {
    const plan = planImagePage(4000, 40, { paper: "a4", orientation: "auto", marginMm: 20 });
    expect(Number.isFinite(plan.drawWidth)).toBe(true);
    expect(plan.drawWidth).toBeGreaterThan(0);
    expect(plan.drawHeight).toBeGreaterThan(0);
    expect(plan.drawX).toBeGreaterThanOrEqual(0);
    expect(plan.drawX + plan.drawWidth).toBeLessThanOrEqual(plan.pageWidth + 1e-6);
  });
});

describe("planImagePage — mode ikuti dimensi gambar", () => {
  it("halaman mengikuti piksel pada 96 DPI dan mengabaikan margin", () => {
    const plan = planImagePage(960, 480, IMAGE_MODE);
    expect(plan.pageWidth).toBeCloseTo(960 * (72 / 96), 4);
    expect(plan.pageHeight).toBeCloseTo(480 * (72 / 96), 4);
    expect(plan.drawWidth).toBeCloseTo(plan.pageWidth, 6);
    expect(plan.drawHeight).toBeCloseTo(plan.pageHeight, 6);
    expect(plan.drawX).toBe(0);
    expect(plan.drawY).toBe(0);
  });
});
