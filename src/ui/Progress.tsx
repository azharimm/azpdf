interface ProgressProps {
  /** Nama proses untuk pembaca layar (bar ini indeterminate/tanpa nilai). */
  label?: string;
  className?: string;
}

export function Progress({ label, className = "" }: ProgressProps) {
  return <div className={`prog ${className}`} role="progressbar" aria-label={label} />;
}
