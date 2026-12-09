import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFocusTrap } from "../a11y/useFocusTrap";
import { useLocale } from "../core/i18n";
import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Lebar maksimum dialog. */
  width?: "sm" | "md" | "lg";
  /** Dialog konfirmasi penting (destruktif) → `role="alertdialog"`. */
  alert?: boolean;
  /** Sembunyikan header bawaan bila isi dialog menggambar tata letak sendiri. */
  hideHeader?: boolean;
  /** ID judul kustom saat `hideHeader` aktif. */
  labelledBy?: string;
  /** ID deskripsi untuk `aria-describedby`. */
  describedBy?: string;
  /** Tandai dialog sedang sibuk memproses. */
  busy?: boolean;
  /** Kelas tambahan untuk `.m-body`. */
  bodyClassName?: string;
}

const WIDTH_CLASS = { sm: "sm", md: "", lg: "lg" } as const;

export function Modal({
  open,
  onClose,
  title = "",
  children,
  width = "md",
  alert = false,
  hideHeader = false,
  labelledBy,
  describedBy,
  busy = false,
  bodyClassName = "",
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(false);
  const { t } = useLocale();

  useFocusTrap(panelRef, open && shown);

  // Munculkan dengan transisi spring: pasang kelas `open` satu frame setelah mount.
  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={`scrim ${shown ? "open" : ""}`} onClick={onClose}>
      <div
        ref={panelRef}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={labelledBy ?? titleId}
        aria-describedby={describedBy}
        aria-busy={busy || undefined}
        className={["modal", WIDTH_CLASS[width]].filter(Boolean).join(" ")}
        onClick={(event) => event.stopPropagation()}
      >
        <i className="grab" aria-hidden="true" />
        {hideHeader ? null : (
          <div className="m-head">
            <h2 id={titleId}>{title}</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              {t("common.close")}
            </Button>
          </div>
        )}
        <div className={`m-body ${bodyClassName}`.trim()}>{children}</div>
      </div>
    </div>
  );
}
