import type { ReactNode } from "react";

type Tone = "ok" | "warn" | "danger" | "neutral" | "accent";

const TONES: Record<Tone, string> = {
  ok: "border-ok/40 text-ok",
  warn: "border-warn/40 text-warn",
  danger: "border-danger/40 text-danger",
  neutral: "border-line text-ink-soft",
  accent: "border-accent/40 text-accent",
};

interface StatusBadgeProps {
  tone?: Tone;
  /** Simbol non-warna agar status tidak hanya dibedakan oleh warna (F15). */
  glyph?: string;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  glyph,
  children,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border bg-card px-2 py-0.5 text-[11px] font-medium ${TONES[tone]} ${className}`}
    >
      {glyph ? (
        <span aria-hidden="true" className="font-mono">
          {glyph}
        </span>
      ) : null}
      {children}
    </span>
  );
}
