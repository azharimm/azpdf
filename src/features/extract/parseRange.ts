export type RangeErrorReason = "empty" | "reversed" | "out-of-range" | "syntax";

export type RangeResult =
  | { ok: true; indices: number[] }
  | { ok: false; reason: RangeErrorReason; detail: string; offending?: string };

/**
 * Parser rentang halaman gaya "1-3, 5, 7-8" (F04/F08).
 * - Nomor mengacu pada urutan workspace saat ini, bukan nomor sumber.
 * - Angka berulang dideduplikasi; urutan mengikuti penulisan.
 * - Rentang terbalik atau di luar batas DITOLAK dengan alasan, tidak dipotong diam-diam.
 */
export function parseRange(input: string, pageCount: number): RangeResult {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: "empty", detail: "Masukkan setidaknya satu halaman." };
  }

  const seen = new Set<number>();
  const order: number[] = [];
  const tokens = trimmed.split(",");

  for (const raw of tokens) {
    const token = raw.trim();
    if (token.length === 0) continue;

    const range = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (start > end) {
        return {
          ok: false,
          reason: "reversed",
          detail: `Rentang ${token} terbalik; tulis dari kecil ke besar.`,
          offending: token,
        };
      }
      if (start < 1 || end > pageCount) {
        return {
          ok: false,
          reason: "out-of-range",
          detail: `Rentang ${token} di luar batas 1–${pageCount}.`,
          offending: token,
        };
      }
      for (let n = start; n <= end; n++) {
        if (!seen.has(n)) {
          seen.add(n);
          order.push(n);
        }
      }
      continue;
    }

    if (/^\d+$/.test(token)) {
      const page = Number(token);
      if (page < 1 || page > pageCount) {
        return {
          ok: false,
          reason: "out-of-range",
          detail: `Halaman ${page} di luar batas 1–${pageCount}.`,
          offending: token,
        };
      }
      if (!seen.has(page)) {
        seen.add(page);
        order.push(page);
      }
      continue;
    }

    return {
      ok: false,
      reason: "syntax",
      detail: `Bagian “${token}” tidak dikenali.`,
      offending: token,
    };
  }

  if (order.length === 0) {
    return { ok: false, reason: "empty", detail: "Tidak ada halaman yang valid." };
  }
  return { ok: true, indices: order };
}
