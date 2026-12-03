/**
 * Pagar uji perangkat (PRD bagian 9). Angka ini PROVISIONAL — Phase 0
 * (kelayakan) menetapkan batas final dari pengukuran, bukan asumsi.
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

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
