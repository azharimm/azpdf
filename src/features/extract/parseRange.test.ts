import { describe, expect, it } from "vitest";
import { parseRange } from "./parseRange";

describe("parseRange", () => {
  it("mengurai campuran rentang dan halaman tunggal", () => {
    const result = parseRange("1-3, 5, 7-8", 10);
    expect(result).toEqual({ ok: true, indices: [1, 2, 3, 5, 7, 8] });
  });

  it("mendeduplikasi angka dan mempertahankan urutan penulisan", () => {
    const result = parseRange("3, 1, 2-3, 1", 5);
    expect(result).toEqual({ ok: true, indices: [3, 1, 2] });
  });

  it("menolak rentang terbalik tanpa memotong diam-diam", () => {
    const result = parseRange("5-2", 10);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("reversed");
  });

  it("menolak halaman di luar batas", () => {
    const single = parseRange("12", 10);
    expect(single.ok).toBe(false);
    if (!single.ok) expect(single.reason).toBe("out-of-range");

    const range = parseRange("1-11", 10);
    expect(range.ok).toBe(false);
    if (!range.ok) expect(range.reason).toBe("out-of-range");
  });

  it("menolak sintaks tak dikenal", () => {
    const result = parseRange("1, dua, 3", 5);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("syntax");
      expect(result.offending).toBe("dua");
    }
  });

  it("menolak input kosong", () => {
    const result = parseRange("   ", 5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("empty");
  });
});
