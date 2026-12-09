import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "../../../core/i18n";
import type { ImageMarginMm, ImageOrientation, ImagePaper } from "../../../core/image/layout";
import { photoSvg } from "../../landing/art";
import type { ProjectImage } from "./ImageCard";

interface SheetPreviewProps {
  firstImage?: ProjectImage;
  paper: ImagePaper;
  orientation: ImageOrientation;
  marginMm: ImageMarginMm;
  /** Panel sedang aktif/terlihat; memicu ukur ulang saat berpindah tab. */
  active: boolean;
}

const DEFAULT_FALLBACK = { width: 260, height: 110 };

/**
 * Pratinjau kertas A4 / dimensi gambar langsung (paritas `.sheetprev` paket desain).
 * Memperlihatkan ukuran kertas, orientasi, garis batas margin, dan proporsi gambar
 * pertama (atau ilustrasi contoh bila belum ada gambar).
 */
export function SheetPreview({
  firstImage,
  paper,
  orientation,
  marginMm,
  active,
}: SheetPreviewProps) {
  const { t } = useLocale();
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState(DEFAULT_FALLBACK);
  const fallbackPhoto = useMemo(() => photoSvg(), []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || !active) return;

    const measure = () => {
      const w = el.clientWidth - 30;
      const h = el.clientHeight - 52;
      if (w > 0 && h > 0) {
        setBoxSize({ width: w, height: h });
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [active]);

  const imgWidth = firstImage?.width ?? 1200;
  const imgHeight = firstImage?.height ?? 900;

  let pageW: number;
  let pageH: number;
  let margin = 0;

  if (paper === "image") {
    pageW = imgWidth;
    pageH = imgHeight;
  } else {
    const landscape =
      orientation === "auto" ? imgWidth > imgHeight : orientation === "landscape";
    pageW = landscape ? 297 : 210;
    pageH = landscape ? 210 : 297;
    margin = marginMm;
  }

  const scale = Math.min(boxSize.width / pageW, boxSize.height / pageH);
  const sheetW = pageW * scale;
  const sheetH = pageH * scale;
  const marginPx = margin * scale;
  const availW = Math.max(1, sheetW - 2 * marginPx);
  const availH = Math.max(1, sheetH - 2 * marginPx);
  const ar = imgWidth / imgHeight;

  let drawW = availW;
  let drawH = availW / ar;
  if (drawH > availH) {
    drawH = availH;
    drawW = availH * ar;
  }

  const label =
    paper === "image"
      ? t("img.sheet.image", { w: imgWidth, h: imgHeight })
      : t("img.sheet.a4", { w: pageW, h: pageH, m: marginMm });

  return (
    <div className="sheetprev" ref={boxRef} aria-hidden="true">
      <div className="sheet" style={{ width: `${sheetW}px`, height: `${sheetH}px` }}>
        <div className="sheet-m" style={{ inset: `${marginPx}px` }}>
          <div className="sheet-img" style={{ width: `${drawW}px`, height: `${drawH}px` }}>
            {firstImage ? (
              <img src={firstImage.url} alt="" draggable={false} />
            ) : (
              <div
                style={{ width: "100%", height: "100%" }}
                dangerouslySetInnerHTML={{ __html: fallbackPhoto }}
              />
            )}
          </div>
        </div>
      </div>
      <span className="mono sheet-l">{label}</span>
    </div>
  );
}
