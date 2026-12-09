import type { CSSProperties, ReactNode } from "react";

/** Palet warna chip asal dokumen (indeks dari SourceDoc.colorIndex). */
export const DOC_COLORS = [
  "#dc2626",
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#0891b2",
] as const;

export function docColor(index: number): string {
  return DOC_COLORS[index % DOC_COLORS.length];
}

interface ChipProps {
  /** Warna garis asal dokumen. */
  color?: string;
  children: ReactNode;
  className?: string;
}

/** Chip asal dokumen (paritas `.chip` paket desain, termasuk garis warna). */
export function Chip({ color, children, className = "" }: ChipProps) {
  return (
    <span className={`chip ${className}`}>
      {color ? (
        <i aria-hidden="true" style={{ "--az-c": color } as CSSProperties} />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
