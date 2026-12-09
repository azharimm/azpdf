import type { PageItem, SourceDoc } from "../../../core/state/types";
import { usePageThumbnail } from "../usePageThumbnail";

/** Kerangka kertas putih saat thumbnail PDF masih dirender atau belum tersedia. */
export function PagePlaceholder() {
  return (
    <span className="dz-page-ph" aria-hidden="true">
      <span className="l l1" />
      <span className="l l2" />
      <span className="l l3" />
      <span className="b" />
    </span>
  );
}

interface PageThumbProps {
  page: PageItem;
  doc: SourceDoc | undefined;
  alt?: string;
  draggable?: boolean;
}

/** Menampilkan thumbnail halaman PDF atau placeholder kertas bila belum siap. */
export function PageThumb({
  page,
  doc,
  alt = "",
  draggable = false,
}: PageThumbProps) {
  const thumbnail = usePageThumbnail(page, doc);

  if (!thumbnail) return <PagePlaceholder />;
  return <img src={thumbnail} alt={alt} draggable={draggable} />;
}
