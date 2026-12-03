import { useEffect, useRef, useState } from "react";
import type { PageItem, SourceDoc } from "../../core/state/types";
import { buildImagePdf } from "../../core/image/build";
import { decodeImageFile, ImageDecodeError } from "../../core/image/decode";
import {
  IMAGE_MARGIN_OPTIONS_MM,
  type ImageMarginMm,
  type ImageOrientation,
  type ImagePaper,
} from "../../core/image/layout";
import { sanitizeFileName } from "../../core/pdf/export";
import {
  checkLimits,
  detectDeviceProfile,
  formatViolation,
} from "../../core/limits";
import { JobCancelledError, LatestJob, throwIfCancelled } from "../../core/jobs/latest";
import { Button } from "../../ui/Button";
import { ImageCard, type ProjectImage } from "./components/ImageCard";

interface ImageProjectProps {
  /** Dipanggil setelah PDF berhasil dibangun; membuka dialog ekspor. */
  onExportReady: (docs: SourceDoc[], pages: PageItem[]) => void;
}

interface ProjectError {
  name: string;
  message: string;
}

function newId(prefix: string): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${uuid}`;
}

function outputName(images: ProjectImage[]): string {
  if (images.length === 1) {
    const base = images[0].name.replace(/\.(jpe?g|png)$/i, "");
    return sanitizeFileName(`${base}-gambar`);
  }
  return "gambar-ke-pdf.pdf";
}

function moveItem(list: ProjectImage[], id: string, toIndex: number): ProjectImage[] {
  const from = list.findIndex((item) => item.id === id);
  if (from < 0) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  const clamped = Math.max(0, Math.min(toIndex, next.length));
  next.splice(clamped, 0, item);
  return next;
}

export function ImageProject({ onExportReady }: ImageProjectProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragging = useRef<string | null>(null);
  const buildJob = useRef(new LatestJob());
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [errors, setErrors] = useState<ProjectError[]>([]);
  const [paper, setPaper] = useState<ImagePaper>("a4");
  const [orientation, setOrientation] = useState<ImageOrientation>("auto");
  const [marginMm, setMarginMm] = useState<ImageMarginMm>(10);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Lepaskan object URL saat komponen dilepas; batalkan pekerjaan berjalan.
  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(
    () => () => {
      buildJob.current.cancel();
      for (const image of imagesRef.current) URL.revokeObjectURL(image.url);
    },
    [],
  );

  const addFiles = async (files: File[]) => {
    const profile = detectDeviceProfile();
    const added: ProjectImage[] = [];
    const failed: ProjectError[] = [];
    let bytesSoFar = images.reduce((total, image) => total + image.bytes.byteLength, 0);

    for (const file of files) {
      const prospectiveCount = images.length + added.length + 1;
      const violations = checkLimits(profile, {
        fileCount: prospectiveCount,
        pageCount: prospectiveCount,
        totalBytes: bytesSoFar + file.size,
      });
      if (violations.length > 0) {
        failed.push({
          name: file.name,
          message: violations.map(formatViolation).join(" "),
        });
        continue;
      }

      try {
        const decoded = await decodeImageFile(file);
        added.push({
          ...decoded,
          url: URL.createObjectURL(new Blob([decoded.bytes], { type: decoded.mime })),
        });
        bytesSoFar += decoded.bytes.byteLength;
      } catch (error) {
        failed.push({
          name: file.name,
          message:
            error instanceof ImageDecodeError ? error.message : "Gagal membaca gambar.",
        });
      }
    }

    if (added.length > 0) setImages((prev) => [...prev, ...added]);
    setErrors(failed);
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((image) => image.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((image) => image.id !== id);
    });
  };

  const moveBy = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= images.length) return;
    setImages((prev) => moveItem(prev, prev[index].id, to));
  };

  const createOutput = async () => {
    if (images.length === 0 || busy) return;
    const snapshot = images.map(({ id, name, mime, bytes, width, height }) => ({
      id,
      name,
      mime,
      bytes,
      width,
      height,
    }));
    const settings = { paper, orientation, marginMm };

    setBusy(true);
    setStatus("Menyusun PDF...");
    try {
      const result = await buildJob.current.run(async (signal) => {
        throwIfCancelled(signal);
        const bytes = await buildImagePdf(snapshot, settings);
        if (signal.aborted) throw new JobCancelledError();
        return bytes;
      });

      if (!result) {
        // Dibatalkan/dikalahkan: jangan kirim hasil basi ke dialog ekspor (F14).
        setStatus("Penyusunan dibatalkan.");
        return;
      }

      const docId = newId("doc");
      const doc: SourceDoc = {
        id: docId,
        name: outputName(images),
        pageCount: images.length,
        sizeBytes: result.byteLength,
        colorIndex: 0,
        bytes: result.slice().buffer as ArrayBuffer,
      };
      const pages: PageItem[] = images.map((_, index) => ({
        id: newId("page"),
        sourceDocId: docId,
        sourcePageIndex: index,
        rotation: 0,
      }));
      setStatus(null);
      onExportReady([doc], pages);
    } catch (error) {
      setStatus(
        error instanceof Error ? `Gagal menyusun PDF: ${error.message}` : "Gagal menyusun PDF.",
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelOutput = () => {
    buildJob.current.cancel();
    setBusy(false);
    setStatus("Penyusunan dibatalkan.");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div>
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card p-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            multiple
            hidden
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files.length > 0) void addFiles(files);
              event.target.value = "";
            }}
          />
          <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
            + Tambah JPEG/PNG
          </Button>
          <span className="text-xs text-ink-soft">
            Proyek gambar terpisah · 1 gambar = 1 halaman · urutkan lewat tombol ↑/↓
            tanpa perlu drag
          </span>
        </div>

        {errors.length > 0 ? (
          <div role="alert" className="mt-3 rounded-md border border-danger/40 bg-card p-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <ul className="space-y-1">
                {errors.map((error) => (
                  <li key={error.name} className="text-danger">
                    <span className="font-medium">{error.name}</span> — {error.message}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setErrors([])}
                className="text-xs text-ink-soft hover:text-ink"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : null}

        {images.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-line bg-card p-10 text-center text-sm text-ink-soft">
            Belum ada gambar. Tambahkan JPEG/PNG untuk mulai.
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
            {images.map((image, index) => (
              <li
                key={image.id}
                draggable
                onDragStart={(event) => {
                  dragging.current = image.id;
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", image.id);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const sourceId =
                    dragging.current ?? event.dataTransfer.getData("text/plain");
                  if (!sourceId) return;
                  setImages((prev) => moveItem(prev, sourceId, index));
                  dragging.current = null;
                }}
              >
                <ImageCard
                  image={image}
                  number={index + 1}
                  onMove={(delta) => moveBy(index, delta)}
                  onRemove={() => removeImage(image.id)}
                  canMoveUp={index > 0}
                  canMoveDown={index < images.length - 1}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="h-fit rounded-lg border border-line bg-card p-3" aria-busy={busy}>
        <h2 className="text-sm font-semibold text-ink">Pengaturan Gambar ke PDF</h2>

        <label className="mt-3 block text-xs text-ink-soft">
          Ukuran kertas
          <select
            value={paper}
            onChange={(event) => setPaper(event.target.value as ImagePaper)}
            className="mt-1 h-9 w-full rounded-md border border-line bg-canvas px-2 text-sm text-ink"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="image">Ikuti dimensi gambar</option>
          </select>
        </label>

        <label className="mt-3 block text-xs text-ink-soft">
          Orientasi
          <select
            value={orientation}
            onChange={(event) => setOrientation(event.target.value as ImageOrientation)}
            disabled={paper === "image"}
            className="mt-1 h-9 w-full rounded-md border border-line bg-canvas px-2 text-sm text-ink disabled:opacity-50"
          >
            <option value="auto">Otomatis sesuai rasio gambar</option>
            <option value="portrait">Potret</option>
            <option value="landscape">Lanskap</option>
          </select>
        </label>

        <label className="mt-3 block text-xs text-ink-soft">
          Margin halaman (A4)
          <select
            value={marginMm}
            onChange={(event) => setMarginMm(Number(event.target.value) as ImageMarginMm)}
            disabled={paper === "image"}
            className="mt-1 h-9 w-full rounded-md border border-line bg-canvas px-2 text-sm text-ink disabled:opacity-50"
          >
            {IMAGE_MARGIN_OPTIONS_MM.map((value) => (
              <option key={value} value={value}>
                {value} mm{value === 10 ? " (Default)" : value === 0 ? " (Tanpa margin)" : ""}
              </option>
            ))}
          </select>
        </label>

        <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-soft">Mode fit</dt>
            <dd className="text-ink">Tanpa crop (Contain)</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-soft">Transparansi PNG</dt>
            <dd className="text-ink">Komposit ke putih</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-soft">Orientasi EXIF</dt>
            <dd className="text-ink">Normalisasi otomatis</dd>
          </div>
        </dl>

        <Button
          variant="primary"
          className="mt-4 w-full"
          onClick={() => void createOutput()}
          disabled={images.length === 0 || busy}
        >
          {busy ? "Menyusun..." : "Buat & Ekspor PDF"}
        </Button>

        {busy ? (
          <Button variant="secondary" className="mt-2 w-full" onClick={cancelOutput}>
            Batalkan penyusunan
          </Button>
        ) : null}

        {status ? (
          <p role="status" aria-live="polite" className="mt-2 text-xs text-ink-soft">
            {status}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
