import { useEffect, useState, type ReactNode } from "react";

interface StickyNavProps {
  children: ReactNode;
  /** Paksa latar kaca tanpa menunggu scroll (mis. workspace). */
  solid?: boolean;
  /** Batasi lebar isi navbar menjadi 860px (mis. halaman privasi). */
  narrow?: boolean;
  className?: string;
}

/** Navbar kaca (`backdrop-filter`) yang menyala setelah halaman di-scroll. */
export function StickyNav({
  children,
  solid = false,
  narrow = false,
  className = "",
}: StickyNavProps) {
  const [scrolled, setScrolled] = useState(solid);

  useEffect(() => {
    if (solid) return;
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""} ${className}`}>
      <div className={`nav-in ${narrow ? "narrow" : ""}`}>{children}</div>
    </header>
  );
}
