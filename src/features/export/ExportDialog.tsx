import { Download, FileCheck2, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "../../core/i18n";
import { LatestJob, throwIfCancelled } from "../../core/jobs/latest";
import { prefersReducedMotion } from "../../core/motion";
import { buildPdf, sanitizeFileName, savePdf } from "../../core/pdf/export";
import { dispatch } from "../../core/state/store";
import type { PageItem, SourceDoc } from "../../core/state/types";
import { PageThumb } from "../workspace/components/PageThumb";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { Input } from "../../ui/Input";
import { Modal } from "../../ui/Modal";
import { Progress } from "../../ui/Progress";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  docs: SourceDoc[];
  pages: PageItem[];
  /** Nama file bawaan opsional (mis. `<nama>-gambar.pdf` untuk Gambar ke PDF). */
  defaultFileName?: string;
}

type Phase = "form" | "processing" | "done-ok" | "cancel" | "error";

const CONFETTI_COLORS = [
  "#dc2626",
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#0891b2",
] as const;

const CONFETTI_PARTICLES = Array.from({ length: 16 }, (_, k) => ({
  color: CONFETTI_COLORS[k % CONFETTI_COLORS.length],
  cx: `${Math.round(Math.cos((k / 16) * Math.PI * 2) * (70 + (k % 3) * 16))}px`,
  cy: `${Math.round(Math.sin((k / 16) * Math.PI * 2) * (56 + (k % 4) * 10) - 10)}px`,
  cr: `${k * 47}deg`,
}));

function defaultName(docs: SourceDoc[], suffix: string): string {
  if (docs.length === 1) {
    const base = docs[0].name.replace(/\.pdf$/i, "");
    return sanitizeFileName(`${base}-${suffix}`);
  }
  return "azpdf-output.pdf";
}

/**
 * Dialog ekspor PDF 3 tahap (paritas `#exportM` paket desain):
 * form (tumpukan thumbnail + nama file + peringatan) → memproses (animasi kartu +
 * progress + batalkan) → selesai/batal/gagal (SVG centang/silang + confetti + kartu file).
 */
export function ExportDialog({
  open,
  onClose,
  docs,
  pages,
  defaultFileName,
}: ExportDialogProps) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<Phase>("form");
  const [fileName, setFileName] = useState("azpdf-output.pdf");
  const [savedName, setSavedName] = useState("azpdf-output.pdf");
  const [message, setMessage] = useState("");
  const exportJob = useRef(new LatestJob());
  const runIdRef = useRef(0);

  const docMap = useMemo(() => new Map(docs.map((doc) => [doc.id, doc])), [docs]);
  const previewPages = useMemo(() => pages.slice(0, 3), [pages]);

  useEffect(() => {
    if (open) {
      runIdRef.current += 1;
      exportJob.current.cancel();
      setPhase("form");
      setMessage("");
      const initial = defaultFileName
        ? sanitizeFileName(defaultFileName)
        : defaultName(docs, t("ws.export.suffix"));
      setFileName(initial);
      setSavedName(initial);
    }
  }, [open, docs, defaultFileName]);

  // Batalkan ekspor berjalan saat dialog dilepas.
  useEffect(() => () => exportJob.current.cancel(), []);

  const run = async () => {
    if (pages.length === 0 || fileName.trim().length === 0) return;
    const myRun = ++runIdRef.current;
    const finalName = sanitizeFileName(fileName);
    setSavedName(finalName);
    setPhase("processing");
    setMessage(t("ws.export.processing"));
    dispatch({ type: "set-status", status: "processing" });

    try {
      const outcome = await exportJob.current.run(async (signal) => {
        throwIfCancelled(signal);
        const bytes = await buildPdf(docs, pages);
        throwIfCancelled(signal);
        return savePdf(bytes, finalName);
      });

      if (myRun !== runIdRef.current) return;

      if (!outcome || outcome === "cancelled") {
        // Dibatalkan/dikalahkan: tidak ada file tulis/unduh yang dianggap berhasil (F14).
        setMessage(t("ws.export.cancelled"));
        dispatch({ type: "set-status", status: "cancelled" });
        setPhase("cancel");
        return;
      }

      if (outcome === "saved") {
        setMessage(t("ws.export.saved"));
        dispatch({ type: "set-status", status: "ready-output" });
      } else {
        setMessage(t("ws.export.downloaded"));
        dispatch({ type: "set-status", status: "downloading" });
      }
      setPhase("done-ok");
    } catch (error) {
      if (myRun !== runIdRef.current) return;
      setMessage(
        error instanceof Error && error.message
          ? t("ws.export.failed", { detail: error.message })
          : t("ws.export.failedNoDetail"),
      );
      dispatch({ type: "set-status", status: "failed" });
      setPhase("error");
    }
  };

  const cancel = () => {
    runIdRef.current += 1;
    exportJob.current.cancel();
    setMessage(t("ws.export.cancelled"));
    dispatch({ type: "set-status", status: "cancelled" });
    setPhase("cancel");
  };

  // Menutup dialog (tombol header / Batal / Escape) juga membatalkan pekerjaan.
  const requestClose = () => {
    runIdRef.current += 1;
    exportJob.current.cancel();
    onClose();
  };

  const showConfetti = phase === "done-ok" && !prefersReducedMotion();

  return (
    <Modal
      open={open}
      onClose={requestClose}
      title={t("ws.export.title")}
      busy={phase === "processing"}
    >
      {phase === "form" ? (
        <div className="ex-form">
          {previewPages.length > 0 ? (
            <div className="ex-stack" aria-hidden="true">
              {previewPages.map((item, idx) => {
                const center = (previewPages.length - 1) / 2;
                const offset = idx - center;
                return (
                  <span
                    key={item.id}
                    className="ex-sheet"
                    style={{
                      transform: `translateX(${offset * 44}px) rotate(${offset * 8}deg)`,
                      zIndex: idx === 1 ? 2 : 1,
                    }}
                  >
                    <PageThumb page={item} doc={docMap.get(item.sourceDocId)} />
                  </span>
                );
              })}
            </div>
          ) : null}

          <Field label={t("ws.export.field")}>
            <Input
              className="mono"
              value={fileName}
              onChange={(event) => setFileName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void run();
              }}
            />
          </Field>

          <p className="mono ex-n">{t("ws.export.count", { n: pages.length })}</p>

          <p className="ex-warn">
            <TriangleAlert size={16} aria-hidden="true" />
            <span>
              {t("ws.export.warnLead")}
              <strong>{t("ws.export.warnBold")}</strong>
              {t("ws.export.warnTail")}
            </span>
          </p>

          <div className="ex-btns">
            <Button variant="ghost" onClick={requestClose}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              icon={<Download size={15} />}
              onClick={() => void run()}
              disabled={pages.length === 0 || fileName.trim().length === 0}
            >
              {t("ws.export.go")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="ex-state">
          <div className="ex-viz" aria-hidden="true">
            {phase === "processing" ? (
              previewPages.map((item, idx) => {
                const center = (previewPages.length - 1) / 2;
                const offset = idx - center;
                return (
                  <span
                    key={item.id}
                    className="fl"
                    style={
                      {
                        "--d": `${idx * 0.18}s`,
                        "--fx": `${offset * 50}px`,
                        "--fr": `${offset * 14}deg`,
                      } as CSSProperties
                    }
                  >
                    <PageThumb page={item} doc={docMap.get(item.sourceDocId)} />
                  </span>
                );
              })
            ) : (
              <svg
                className={`ex-check ${
                  phase === "error" ? "err" : phase === "cancel" ? "neu" : ""
                }`}
                viewBox="0 0 84 84"
              >
                <circle cx="42" cy="42" r="38" />
                <path
                  d={
                    phase === "done-ok"
                      ? "M26 43l11 11 22-24"
                      : "M30 30l24 24M54 30L30 54"
                  }
                />
              </svg>
            )}

            {showConfetti
              ? CONFETTI_PARTICLES.map((particle, idx) => (
                  <i
                    key={idx}
                    className="confetti"
                    style={
                      {
                        left: 60,
                        top: 42,
                        background: particle.color,
                        "--cx": particle.cx,
                        "--cy": particle.cy,
                        "--cr": particle.cr,
                      } as CSSProperties
                    }
                  />
                ))
              : null}
          </div>

          <p
            className={`ex-msg ${phase === "error" ? "err" : ""}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>

          {phase === "processing" ? <Progress label={message} /> : null}

          {phase === "done-ok" ? (
            <div className="ex-file">
              <FileCheck2 size={16} aria-hidden="true" />
              <b className="mono">{savedName}</b>
              <em className="mono">{t("ws.export.pagesShort", { n: pages.length })}</em>
            </div>
          ) : null}

          <div className="ex-btns">
            {phase === "processing" ? (
              <Button variant="secondary" onClick={cancel}>
                {t("ws.export.cancel")}
              </Button>
            ) : (
              <Button variant="secondary" onClick={requestClose}>
                {t("common.close")}
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
