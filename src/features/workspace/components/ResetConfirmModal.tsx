import { TriangleAlert } from "lucide-react";
import { useId } from "react";
import { useLocale } from "../../../core/i18n";
import { Button } from "../../../ui/Button";
import { Modal } from "../../../ui/Modal";

interface ResetConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Dialog konfirmasi reset workspace (`role="alertdialog"`), menggantikan
 * `window.confirm` bawaan browser dengan desain peringatan ter-styling.
 */
export function ResetConfirmModal({
  open,
  onClose,
  onConfirm,
}: ResetConfirmModalProps) {
  const titleId = useId();
  const bodyId = useId();
  const { t } = useLocale();

  return (
    <Modal
      open={open}
      onClose={onClose}
      width="sm"
      alert
      hideHeader
      labelledBy={titleId}
      describedBy={bodyId}
      bodyClassName="rs"
    >
      <span className="rs-ic" aria-hidden="true">
        <TriangleAlert size={26} />
      </span>
      <h2 id={titleId}>{t("ws.reset.title")}</h2>
      <p id={bodyId}>{t("ws.reset.body")}</p>
      <div className="ex-btns">
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button variant="primary" className="danger-solid" onClick={onConfirm}>
          {t("ws.reset")}
        </Button>
      </div>
    </Modal>
  );
}
