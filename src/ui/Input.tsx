import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Tandai input tidak valid (goyang + border merah) tanpa harus mengulang kelas. */
  error?: boolean;
}

export function Input({ error = false, className = "", ...rest }: InputProps) {
  const classes = ["input", error ? "err" : "", className].filter(Boolean).join(" ");
  return <input className={classes} aria-invalid={error || undefined} {...rest} />;
}
