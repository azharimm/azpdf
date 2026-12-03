import type { ReactNode } from "react";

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

export function Chip({ color, children, className = "" }: ChipProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded border border-line bg-card/80 px-1.5 py-0.5 text-[11px] text-ink-soft ${className}`}
    >
      {color ? (
        <span
          aria-hidden="true"
          className="h-2.5 w-1 rounded-full"
          style={{ backgroundColor: color }}
        />
      ) : null}
      <span className="truncate">{children}</span>
    </span>
  );
}
