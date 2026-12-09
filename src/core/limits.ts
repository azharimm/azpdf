/**
 * Pagar uji perangkat (PRD bagian 9). Angka ini PROVISIONAL — Phase 0
 * (kelayakan) menetapkan batas final dari pengukuran, bukan asumsi.
 *
 * Phase 4 memakai `detectDeviceProfile` untuk memilih profil dan menegakkan
 * batas sebelum pekerjaan berat dijalankan (guard resource).
 */
export const DEVICE_LIMITS = {
  desktop: { maxFiles: 20, maxPages: 200, maxTotalBytes: 100 * 1024 * 1024 },
  mobile: { maxFiles: 10, maxPages: 50, maxTotalBytes: 25 * 1024 * 1024 },
} as const;

export type DeviceProfile = keyof typeof DEVICE_LIMITS;

export interface LimitCheckInput {
  fileCount: number;
  pageCount: number;
  totalBytes: number;
}

export interface LimitViolation {
  kind: "files" | "pages" | "bytes";
  limit: number;
  actual: number;
}

/** Periksa input terhadap profil perangkat. Mengembalikan daftar pelanggaran. */
export function checkLimits(
  profile: DeviceProfile,
  input: LimitCheckInput,
): LimitViolation[] {
  const limit = DEVICE_LIMITS[profile];
  const violations: LimitViolation[] = [];
  if (input.fileCount > limit.maxFiles) {
    violations.push({ kind: "files", limit: limit.maxFiles, actual: input.fileCount });
  }
  if (input.pageCount > limit.maxPages) {
    violations.push({ kind: "pages", limit: limit.maxPages, actual: input.pageCount });
  }
  if (input.totalBytes > limit.maxTotalBytes) {
    violations.push({ kind: "bytes", limit: limit.maxTotalBytes, actual: input.totalBytes });
  }
  return violations;
}

/**
 * Perkirakan profil perangkat dari sinyal yang tersedia. Konservatif: bila
 * ragu, pilih profil mobile yang batasnya lebih kecil.
 */
export function detectDeviceProfile(): DeviceProfile {
  if (typeof navigator === "undefined") return "desktop";

  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof deviceMemory === "number" && deviceMemory > 0 && deviceMemory <= 4) {
    return "mobile";
  }

  const cores = navigator.hardwareConcurrency ?? 8;
  if (cores > 0 && cores <= 4) return "mobile";

  const coarsePointer =
    typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const narrowViewport =
    typeof window !== "undefined" && window.innerWidth > 0 && window.innerWidth < 768;
  if (coarsePointer && narrowViewport) return "mobile";

  return "desktop";
}

type LimitMessageKey = "limit.files" | "limit.pages" | "limit.bytes";

/** Pesan pelanggaran yang bisa ditampilkan langsung ke pengguna. */
export function formatViolation(
  violation: LimitViolation,
  t?: (key: LimitMessageKey, vars: Record<string, string | number>) => string,
): string {
  const limitText =
    violation.kind === "bytes" ? formatBytes(violation.limit) : violation.limit;
  const actualText =
    violation.kind === "bytes" ? formatBytes(violation.actual) : violation.actual;

  if (t) {
    return t(`limit.${violation.kind}` as LimitMessageKey, {
      limit: limitText,
      actual: actualText,
    });
  }

  switch (violation.kind) {
    case "files":
      return `Maksimum ${limitText} file (mencoba ${actualText}).`;
    case "pages":
      return `Maksimum ${limitText} halaman (mencoba ${actualText}).`;
    case "bytes":
      return `Ukuran total melebihi ${limitText} (mencoba ${actualText}).`;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
