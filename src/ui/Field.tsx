import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, children, className = "" }: FieldProps) {
  return (
    <label className={`field ${className}`} htmlFor={htmlFor}>
      <span>{label}</span>
      {children}
    </label>
  );
}
