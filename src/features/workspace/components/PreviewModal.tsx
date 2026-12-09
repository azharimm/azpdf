import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "../../../core/i18n";
import type { PageItem, SourceDoc } from "../../../core/state/types";
import { Button } from "../../../ui/Button";
import { Modal } from "../../../ui/Modal";
import { PageThumb } from "./PageThumb";

const ZOOMS = [0.75, 1, 1.5] as const;

interface PreviewModalProps {
  open: boolean;
  pages: PageItem[];
  docs: SourceDoc[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

/**
 * Dialog pratinjau halaman besar (paritas `#previewM` paket desain):
 * navigasi Sebelumnya/Berikutnya + panah keyboard, zoom 75%/100%/150%,
 * animasi geser antarhalaman, dan filmstrip thumbnail di bagian bawah.
 */
export function PreviewModal({
  open,
  pages,
  docs,
  currentIndex,
  onSelectIndex,
  onClose,
}: PreviewModalProps) {
  const { t } = useLocale();
  const [zoom, setZoom] = useState(1);
  const pageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const prevIndexRef = useRef<number>(-1);

  const docMap = useMemo(() => new Map(docs.map((doc) => [doc.id, doc])), [docs]);
  const page = currentIndex >= 0 && currentIndex < pages.length ? pages[currentIndex] : null;
  const doc = page ? docMap.get(page.sourceDocId) : undefined;

  useEffect(() => {
    if (open) {
      setZoom(1);
      prevIndexRef.current = currentIndex;
    } else {
      prevIndexRef.current = -1;
    }
  }, [open]);

  // Efek geser arah halaman saat pindah lewat tombol, panah, atau filmstrip.
  useEffect(() => {
    if (!open || !page) return;
    const prev = prevIndexRef.current;
    prevIndexRef.current = currentIndex;
    const el = pageRef.current;
    if (!el || prev < 0 || prev === currentIndex) return;
    const dir = currentIndex > prev ? 1 : -1;
    el.style.setProperty("--sx", `${dir * 40}px`);
    el.classList.remove("swap");
    void el.offsetWidth;
    el.classList.add("swap");
  }, [open, currentIndex, page]);

  // Gulir filmstrip agar thumbnail halaman aktif tetap terlihat.
  useEffect(() => {
    if (!open) return;
    const active = stripRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    active?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [open, currentIndex]);

  // Navigasi cepat dengan panah kiri/kanan saat modal pratinjau terbuka.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && currentIndex > 0) {
        onSelectIndex(currentIndex - 1);
      } else if (event.key === "ArrowRight" && currentIndex < pages.length - 1) {
        onSelectIndex(currentIndex + 1);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, currentIndex, pages.length, onSelectIndex]);

  if (!page) return null;

  const number = currentIndex + 1;
  const total = pages.length;
  const rotation = ((page.rotation % 360) + 360) % 360;
  const sideways = rotation === 90 || rotation === 270;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("ws.preview.title", { n: number, total })}
      width="lg"
    >
      <div className="pv-bar">
        <Button
          size="sm"
          variant="secondary"
          icon={<ChevronLeft size={15} />}
          onClick={() => onSelectIndex(currentIndex - 1)}
          disabled={currentIndex <= 0}
        >
          {t("ws.preview.prev")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onSelectIndex(currentIndex + 1)}
          disabled={currentIndex >= total - 1}
        >
          {t("ws.preview.next")}
          <span aria-hidden="true" className="inline-flex">
            <ChevronRight size={15} />
          </span>
        </Button>

        <i className="sep" aria-hidden="true" />

        <div className="zoom">
          {ZOOMS.map((value) => (
            <Button
              key={value}
              size="xs"
              variant="ghost"
              onClick={() => setZoom(value)}
              aria-pressed={zoom === value}
            >
              {`${Math.round(value * 100)}%`}
            </Button>
          ))}
        </div>

        <span className="pv-src">
          {t("ws.preview.source", {
            file: doc?.name ?? "—",
            n: page.sourcePageIndex + 1,
          })}
        </span>
      </div>

      <div className="pv-stage">
        <div className="pv-zoom" style={{ transform: `scale(${zoom})` }}>
          <div
            ref={pageRef}
            className="pv-page"
            role="img"
            aria-label={t("ws.preview.alt", {
              file: doc?.name ?? "dokumen",
              n: page.sourcePageIndex + 1,
            })}
            style={
              {
                transform: `rotate(${rotation}deg) scale(${sideways ? 0.72 : 1})`,
              } as CSSProperties
            }
          >
            <PageThumb page={page} doc={doc} />
          </div>
        </div>
      </div>

      <div className="pv-strip" ref={stripRef}>
        {pages.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={t("ws.preview.thumbAria", { n: idx + 1 })}
            aria-current={idx === currentIndex ? "true" : undefined}
            onClick={() => onSelectIndex(idx)}
          >
            <PageThumb page={item} doc={docMap.get(item.sourceDocId)} />
          </button>
        ))}
      </div>
    </Modal>
  );
}
