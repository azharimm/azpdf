import type { ReactNode } from "react";

export type BadgeTone = "ok" | "warn" | "danger" | "neutral" | "accent";

const TONE_CLASS: Record<BadgeTone, string> = {
  ok: "ok",
  warn: "warn",
  danger: "danger",
  neutral: "",
  accent: "accent",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  /** Ikon kecil di kiri label (ikon hanya visual; status juga punya teks). */
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Lencana status bergaya `.badge` paket desain. */
export function StatusBadge({
  tone = "neutral",
  icon,
  children,
  className = "",
}: StatusBadgeProps) {
  const classes = ["badge", TONE_CLASS[tone], className].filter(Boolean).join(" ");
  return (
    <span className={classes}>
      {icon ? (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
