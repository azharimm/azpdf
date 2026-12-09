import { CloudUpload } from "lucide-react";

interface DragoverOverlayProps {
  open: boolean;
  label: string;
}

/**
 * Overlay seret-lepas layar penuh saat berkas diseret ke jendela ketika
 * dropzone kosong tidak lagi tampil.
 */
export function DragoverOverlay({ open, label }: DragoverOverlayProps) {
  return (
    <div className={`dragover ${open ? "on" : ""}`} aria-hidden={!open}>
      <div className="do-card">
        <span className="do-ic" aria-hidden="true">
          <CloudUpload size={28} />
        </span>
        <b>{label}</b>
      </div>
    </div>
  );
}
