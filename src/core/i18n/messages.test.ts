import { describe, expect, it } from "vitest";
import { isLocale } from "./locale";
import { en, id, type MessageKey } from "./messages";
import { formatViolation } from "../limits";

function placeholders(text: string): string[] {
  return Array.from(text.matchAll(/\{(\w+)\}/g), (m) => m[1]).sort();
}

describe("i18n messages", () => {
  const idKeys = Object.keys(id) as MessageKey[];
  const enKeys = Object.keys(en) as MessageKey[];

  it("memiliki set kunci yang identik dan tidak kosong antara id dan en", () => {
    expect(enKeys.sort()).toEqual(idKeys.slice().sort());
    for (const key of idKeys) {
      expect(id[key].trim().length, `id.${key} kosong`).toBeGreaterThan(0);
      expect(en[key].trim().length, `en.${key} kosong`).toBeGreaterThan(0);
    }
  });

  it("mempertahankan placeholder variabel yang sama di id dan en", () => {
    for (const key of idKeys) {
      expect(placeholders(en[key]), `placeholder mismatch pada ${key}`).toEqual(
        placeholders(id[key]),
      );
    }
  });

  it("memvalidasi kode locale yang didukung", () => {
    expect(isLocale("id")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it("memformat pelanggaran batas sesuai kamus bahasa", () => {
    const tEn = (key: "limit.files" | "limit.pages" | "limit.bytes", vars: Record<string, string | number>) =>
      en[key].replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
    expect(formatViolation({ kind: "files", limit: 20, actual: 21 }, tEn)).toBe(
      "Maximum 20 files (tried 21).",
    );
  });
});
