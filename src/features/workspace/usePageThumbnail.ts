import { useEffect, useReducer } from "react";
import type { PageItem, SourceDoc } from "../../core/state/types";
import {
  getThumb,
  renderPageImage,
  requestThumb,
  subscribeThumbs,
  thumbKey,
} from "../../core/pdf/thumbs";

/**
 * Ambil thumbnail halaman dari cache, minta render bila belum ada, dan
 * re-render komponen saat thumbnail siap. Rotasi diterapkan via CSS di PageCard.
 */
export function usePageThumbnail(
  page: PageItem,
  doc: SourceDoc | undefined,
): string | null {
  const [, force] = useReducer((n: number) => n + 1, 0);
  const key = doc ? thumbKey(doc.id, page.sourcePageIndex) : null;

  useEffect(() => {
    if (!doc || !key) return;
    const unsubscribe = subscribeThumbs(force);
    requestThumb(key, () =>
      renderPageImage(doc.id, doc.bytes, page.sourcePageIndex),
    );
    return unsubscribe;
  }, [doc, key, page.sourcePageIndex]);

  return key ? getThumb(key) : null;
}
