/**
 * Cek apakah pengguna meminta pengurangan gerak lewat OS (`prefers-reduced-motion`)
 * atau lewat parameter `?rm=1` (kelas `.rm` pada `<html>`).
 */
export function prefersReducedMotion(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document.documentElement.classList.contains("rm") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
