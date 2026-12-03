interface LogoProps {
  size?: number;
  withWordmark?: boolean;
}

/** Mark AzPDF: halaman dengan lipatan dan aksen vermilion. */
export function Logo({ size = 28, withWordmark = true }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        role="img"
        aria-label="AzPDF"
      >
        <rect x="4" y="2" width="20" height="28" rx="3" fill="var(--az-card)" stroke="var(--az-line)" />
        <path d="M18 2v6h6" fill="none" stroke="var(--az-line)" />
        <path d="M18 2l6 6" fill="none" stroke="var(--az-line)" />
        <rect x="8" y="12" width="12" height="2" rx="1" fill="var(--az-accent)" />
        <rect x="8" y="17" width="12" height="1.5" rx="0.75" fill="var(--az-ink-soft)" opacity="0.6" />
        <rect x="8" y="21" width="8" height="1.5" rx="0.75" fill="var(--az-ink-soft)" opacity="0.6" />
      </svg>
      {withWordmark ? (
        <span className="text-lg font-bold tracking-tight text-ink">AzPDF</span>
      ) : null}
    </span>
  );
}
