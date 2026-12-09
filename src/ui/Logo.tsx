import { useId } from "react";

interface LogoProps {
  size?: number;
  withWordmark?: boolean;
}

/**
 * Mark AzPDF — "Monogram Seal" (Opsi 1): lencana vermilion dengan lembaran
 * putih berlipat dan monogram "A" dua nada. Gradien diberi id unik per instance
 * agar beberapa logo di satu halaman (landing memakai empat) tidak saling
 * menimpa. Ukuran tampilan diatur oleh kelas `.logo-mark` di tiap konteks.
 */
export function Logo({ size = 28, withWordmark = true }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `azpdf-logo-bg-${uid}`;
  const foldId = `azpdf-logo-fold-${uid}`;

  return (
    <span className="inline-flex items-center gap-2">
      <svg
        className="logo-mark"
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="AzPDF"
      >
        <defs>
          <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>
          <linearGradient id={foldId} x1="36" y1="12" x2="48" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEE2E2" />
            <stop offset="100%" stopColor="#FCA5A5" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill={`url(#${bgId})`} />
        <rect
          x="4.75"
          y="4.75"
          width="54.5"
          height="54.5"
          rx="13.25"
          stroke="#FFFFFF"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />
        <path
          d="M16 16C16 13.7909 17.7909 12 20 12H36.5L48 23.5V48C48 50.2091 46.2091 52 44 52H20C17.7909 52 16 50.2091 16 48V16Z"
          fill="#FFFFFF"
        />
        <path d="M36.5 12V20C36.5 21.933 38.067 23.5 40 23.5H48L36.5 12Z" fill={`url(#${foldId})`} />
        <path d="M32 23L22.5 45H27.7L32 34.4V23Z" fill="#991B1B" />
        <path d="M32 23L41.5 45H36.3L32 34.4V23Z" fill="#DC2626" />
        <rect x="27.2" y="36.2" width="9.6" height="3.6" rx="1" fill="#DC2626" />
      </svg>
      {withWordmark ? (
        <span className="text-lg font-bold tracking-tight text-ink">AzPDF</span>
      ) : null}
    </span>
  );
}
