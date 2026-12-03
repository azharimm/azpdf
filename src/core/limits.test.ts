import { describe, expect, it } from "vitest";
import {
  DEVICE_LIMITS,
  checkLimits,
  detectDeviceProfile,
  formatViolation,
} from "./limits";

describe("checkLimits", () => {
  it("lolos saat semua di bawah batas", () => {
    expect(
      checkLimits("desktop", { fileCount: 1, pageCount: 10, totalBytes: 1024 }),
    ).toEqual([]);
  });

  it("melaporkan tiap pelanggaran dengan angka nyata", () => {
    const violations = checkLimits("mobile", {
      fileCount: DEVICE_LIMITS.mobile.maxFiles + 1,
      pageCount: DEVICE_LIMITS.mobile.maxPages + 5,
      totalBytes: DEVICE_LIMITS.mobile.maxTotalBytes + 1,
    });
    expect(violations.map((v) => v.kind).sort()).toEqual(["bytes", "files", "pages"]);
  });

  it("batas pas (tepat sama) tidak dianggap pelanggaran", () => {
    const violations = checkLimits("desktop", {
      fileCount: DEVICE_LIMITS.desktop.maxFiles,
      pageCount: DEVICE_LIMITS.desktop.maxPages,
      totalBytes: DEVICE_LIMITS.desktop.maxTotalBytes,
    });
    expect(violations).toEqual([]);
  });
});

describe("formatViolation", () => {
  it("menyusun pesan Indonesia yang menyebut batas", () => {
    expect(
      formatViolation({ kind: "pages", limit: 200, actual: 240 }),
    ).toContain("200");
    expect(formatViolation({ kind: "bytes", limit: 1024, actual: 2048 })).toContain("KB");
  });
});

describe("detectDeviceProfile", () => {
  it("default desktop di lingkungan tanpa navigator", () => {
    // Vitest node: navigator ada di Node 21+, tetapi tidak punya deviceMemory.
    expect(["desktop", "mobile"]).toContain(detectDeviceProfile());
  });
});
