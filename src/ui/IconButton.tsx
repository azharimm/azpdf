import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Nama aksi untuk `aria-label` dan tooltip (ikon hanya visual). */
  label: string;
  variant?: "default" | "danger";
  children: ReactNode;
}

export function IconButton({
  label,
  variant = "default",
  className = "",
  children,
  ...rest
}: IconButtonProps) {
  const classes = ["iconbtn", variant === "danger" ? "del" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={classes} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}
