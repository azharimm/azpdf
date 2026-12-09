/**
 * Cek apakah pengguna meminta pengurangan gerak lewat OS (`prefers-reduced-motion`)
 * atau lewat parameter `?rm=1` (kelas `.rm` pada `<html>`).
 */
export function prefersReducedMotion(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document.documentElement.classList.contains("rm") ||
    new URLSearchParams(window.location.search).get("rm") === "1" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
