import { FileStack, Plus, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "../../core/i18n";
import { buildImagePdf } from "../../core/image/build";
import { decodeImageFile, ImageDecodeError } from "../../core/image/decode";
import {
  type ImageMarginMm,
  type ImageOrientation,
  type ImagePaper,
} from "../../core/image/layout";
import { JobCancelledError, LatestJob, throwIfCancelled } from "../../core/jobs/latest";
import {
  checkLimits,
  detectDeviceProfile,
  formatViolation,
} from "../../core/limits";
import { sanitizeFileName } from "../../core/pdf/export";
import type { PageItem, SourceDoc } from "../../core/state/types";
import { Button } from "../../ui/Button";
import { Progress } from "../../ui/Progress";
import { DragoverOverlay } from "../workspace/components/DragoverOverlay";
import { ImageCard, type ProjectImage } from "./components/ImageCard";
import { ImageDropzone } from "./components/ImageDropzone";
import { SheetPreview } from "./components/SheetPreview";

interface ImageProjectProps {
  /** Dipanggil setelah PDF berhasil dibangun; membuka dialog ekspor. */
  onExportReady: (docs: SourceDoc[], pages: PageItem[], defaultName: string) => void;
  /** Panel proyek gambar sedang aktif/terlihat. */
  active: boolean;
  /** Ada modal/dialog terbuka sehingga seret-lepas berkas diabaikan. */
  modalOpen: boolean;
}

interface ProjectError {
  name: string;
  message: string;
}

interface RadioOption<T extends string | number> {
  value: T;
  label: string;
}

interface RadioGroupProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly RadioOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

function RadioGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: RadioGroupProps<T>) {
  const legendId = useId();
  const groupRef = useRef<HTMLDivElement>(null);

  const selectAt = (index: number) => {
    if (disabled) return;
    const next = options[index];
    if (!next) return;
    onChange(next.value);
    groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')?.[index]?.focus();
  };

  return (
    <fieldset className={`opt ${disabled ? "dis" : ""}`}>
      <legend id={legendId}>{label}</legend>
      <div ref={groupRef} className="radios" role="radiogroup" aria-labelledby={legendId}>
        {options.map((option, index) => {
          const checked = value === option.value;
          return (
            <button
              key={String(option.value)}
              type="button"
              role="radio"
              tabIndex={checked ? 0 : -1}
              aria-checked={checked}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => {
                let nextIndex = -1;
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  nextIndex = (index + 1) % options.length;
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  nextIndex = (index - 1 + options.length) % options.length;
                }
                if (nextIndex < 0) return;
                event.preventDefault();
                selectAt(nextIndex);
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function newId(prefix: string): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${uuid}`;
}

function outputName(
  images: ProjectImage[],
  suffix: string,
  fallback: string,
): string {
  if (images.length === 1) {
    const base = images[0].name.replace(/\.(jpe?g|png)$/i, "");
    return sanitizeFileName(`${base}-${suffix}`);
  }
  return fallback;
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

function isFileDrag(event: { dataTransfer: DataTransfer | null }): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

export function ImageProject({ onExportReady, active, modalOpen }: ImageProjectProps) {
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragging = useRef<string | null>(null);
  const dragDepth = useRef(0);
  const buildJob = useRef(new LatestJob());
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [errors, setErrors] = useState<ProjectError[]>([]);
  const [paper, setPaper] = useState<ImagePaper>("a4");
  const [orientation, setOrientation] = useState<ImageOrientation>("auto");
  const [marginMm, setMarginMm] = useState<ImageMarginMm>(10);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [stageFileOver, setStageFileOver] = useState(false);
  const [windowFileOver, setWindowFileOver] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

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
    if (files.length === 0) return;
    const current = imagesRef.current;
    const profile = detectDeviceProfile();
    const added: ProjectImage[] = [];
    const failed: ProjectError[] = [];
    let bytesSoFar = current.reduce((total, image) => total + image.bytes.byteLength, 0);

    for (const file of files) {
      const prospectiveCount = current.length + added.length + 1;
      const violations = checkLimits(profile, {
        fileCount: prospectiveCount,
        pageCount: prospectiveCount,
        totalBytes: bytesSoFar + file.size,
      });
      if (violations.length > 0) {
        failed.push({
          name: file.name,
          message: violations.map((violation) => formatViolation(violation, t)).join(" "),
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
            error instanceof ImageDecodeError
              ? t(`err.img.${error.kind}`)
              : t("err.img.read"),
        });
      }
    }

    if (added.length > 0) setImages((prev) => [...prev, ...added]);
    setErrors(failed);
  };

  const addFilesRef = useRef(addFiles);
  addFilesRef.current = addFiles;

  // Seret-lepas berkas di seluruh jendela saat tab Gambar ke PDF aktif.
  useEffect(() => {
    if (!active) {
      dragDepth.current = 0;
      setWindowFileOver(false);
      setStageFileOver(false);
      return;
    }

    const onDragEnter = (event: DragEvent) => {
      if (!isFileDrag(event) || modalOpen) return;
      event.preventDefault();
      dragDepth.current += 1;
      setWindowFileOver(true);
    };
    const onDragOver = (event: DragEvent) => {
      if (!isFileDrag(event) || modalOpen) return;
      event.preventDefault();
    };
    const onDragLeave = (event: DragEvent) => {
      if (!isFileDrag(event)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setWindowFileOver(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setWindowFileOver(false);
      setStageFileOver(false);
      if (modalOpen) return;
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (files.length > 0) void addFilesRef.current(files);
    };
    const onBlur = () => {
      dragDepth.current = 0;
      setWindowFileOver(false);
      setStageFileOver(false);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
      window.removeEventListener("blur", onBlur);
    };
  }, [active, modalOpen]);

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
    const defaultExportName = outputName(
      images,
      t("img.export.suffix"),
      t("img.export.default"),
    );

    setBusy(true);
    setStatusError(false);
    setStatus(t("img.status.building"));
    try {
      const result = await buildJob.current.run(async (signal) => {
        throwIfCancelled(signal);
        const bytes = await buildImagePdf(snapshot, settings);
        if (signal.aborted) throw new JobCancelledError();
        return bytes;
      });

      if (!result) {
        // Dibatalkan/dikalahkan: jangan kirim hasil basi ke dialog ekspor (F14).
        setStatusError(false);
        setStatus(t("img.status.cancelled"));
        return;
      }

      const docId = newId("doc");
      const doc: SourceDoc = {
        id: docId,
        name: defaultExportName,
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
      setStatusError(false);
      onExportReady([doc], pages, defaultExportName);
    } catch (error) {
      setStatusError(true);
      setStatus(
        error instanceof Error && error.message
          ? t("img.status.failed", { detail: error.message })
          : t("img.status.failedNoDetail"),
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelOutput = () => {
    buildJob.current.cancel();
    setBusy(false);
    setStatusError(false);
    setStatus(t("img.status.cancelled"));
  };

  const openPicker = () => inputRef.current?.click();

  const paperOptions: readonly RadioOption<ImagePaper>[] = [
    { value: "a4", label: t("img.settings.paper.a4") },
    { value: "image", label: t("img.settings.paper.image") },
  ];

  const orientationOptions: readonly RadioOption<ImageOrientation>[] = [
    { value: "auto", label: t("img.settings.orientation.auto") },
    { value: "portrait", label: t("img.settings.orientation.portrait") },
    { value: "landscape", label: t("img.settings.orientation.landscape") },
  ];

  const marginOptions: readonly RadioOption<ImageMarginMm>[] = [
    { value: 10, label: t("img.settings.margin.default") },
    { value: 0, label: t("img.settings.margin.none") },
    { value: 20, label: t("img.settings.margin.wide") },
  ];

  return (
    <div className="imgwrap">
      <div>
        <div className="toolbar">
          <div className="tb-scroll">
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
            <Button
              size="sm"
              variant="secondary"
              icon={<Plus size={15} />}
              onClick={openPicker}
            >
              {t("img.add")}
            </Button>
            <span className="tb-note">{t("img.note")}</span>
          </div>
        </div>

        {errors.length > 0 ? (
          <div className="alert" role="alert">
            <TriangleAlert size={18} aria-hidden="true" />
            <ul>
              {errors.map((error) => (
                <li key={error.name}>
                  <b>{error.name}</b> — {error.message}
                </li>
              ))}
            </ul>
            <Button size="xs" variant="ghost" onClick={() => setErrors([])}>
              {t("common.close")}
            </Button>
          </div>
        ) : null}

        <div
          onDragEnter={(event) => {
            if (!isFileDrag(event)) return;
            event.preventDefault();
            setStageFileOver(true);
          }}
          onDragOver={(event) => {
            if (!isFileDrag(event)) return;
            event.preventDefault();
          }}
          onDragLeave={(event) => {
            if (!isFileDrag(event)) return;
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setStageFileOver(false);
            }
          }}
          onDrop={(event) => {
            if (!isFileDrag(event)) return;
            event.preventDefault();
            event.stopPropagation();
            dragDepth.current = 0;
            setStageFileOver(false);
            setWindowFileOver(false);
            const files = Array.from(event.dataTransfer.files);
            if (files.length > 0) void addFiles(files);
          }}
        >
          {images.length === 0 ? (
            <ImageDropzone over={stageFileOver || windowFileOver} onPick={openPicker} />
          ) : (
            <ul className="igrid">
              {images.map((image, index) => (
                <li
                  key={image.id}
                  className={[
                    "pc",
                    draggingId === image.id ? "dragging" : "",
                    dragOverId === image.id && draggingId !== image.id ? "dropl" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  draggable
                  onDragStart={(event) => {
                    dragging.current = image.id;
                    setDraggingId(image.id);
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", image.id);
                  }}
                  onDragEnd={() => {
                    dragging.current = null;
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  onDragOver={(event) => {
                    if (isFileDrag(event) || !dragging.current) return;
                    event.preventDefault();
                    if (dragOverId !== image.id) setDragOverId(image.id);
                  }}
                  onDrop={(event) => {
                    if (isFileDrag(event)) return;
                    event.preventDefault();
                    event.stopPropagation();
                    const sourceId =
                      dragging.current ?? event.dataTransfer.getData("text/plain");
                    dragging.current = null;
                    setDraggingId(null);
                    setDragOverId(null);
                    if (!sourceId) return;
                    setImages((prev) => moveItem(prev, sourceId, index));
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

              <li>
                <button
                  type="button"
                  className={`addtile ${stageFileOver ? "over" : ""}`}
                  onClick={openPicker}
                >
                  <span className="at-ic">
                    <Plus size={20} />
                  </span>
                  <span>{t("img.add")}</span>
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>

      <aside className="iset" aria-busy={busy}>
        <h2>{t("img.settings.title")}</h2>

        <SheetPreview
          firstImage={images[0]}
          paper={paper}
          orientation={orientation}
          marginMm={marginMm}
          active={active}
        />

        <RadioGroup
          label={t("img.settings.paper")}
          value={paper}
          options={paperOptions}
          onChange={setPaper}
        />
        <RadioGroup
          label={t("img.settings.orientation")}
          value={orientation}
          options={orientationOptions}
          onChange={setOrientation}
          disabled={paper === "image"}
        />
        <RadioGroup
          label={t("img.settings.margin")}
          value={marginMm}
          options={marginOptions}
          onChange={setMarginMm}
          disabled={paper === "image"}
        />

        <dl className="facts2">
          <div>
            <dt>{t("img.facts.fit")}</dt>
            <dd>{t("img.facts.fitVal")}</dd>
          </div>
          <div>
            <dt>{t("img.facts.png")}</dt>
            <dd>{t("img.facts.pngVal")}</dd>
          </div>
          <div>
            <dt>{t("img.facts.exif")}</dt>
            <dd>{t("img.facts.exifVal")}</dd>
          </div>
        </dl>

        <Button
          variant="primary"
          className="build"
          icon={<FileStack size={16} />}
          onClick={() => void createOutput()}
          disabled={images.length === 0 || busy}
        >
          <span>{busy ? t("img.building") : t("img.build")}</span>
        </Button>

        {busy ? (
          <div className="busy">
            <Progress label={status ?? t("img.building")} />
            <Button size="sm" variant="secondary" onClick={cancelOutput}>
              {t("img.cancel")}
            </Button>
          </div>
        ) : null}

        {status ? (
          <p
            className={`istatus ${statusError ? "err" : ""}`}
            role="status"
            aria-live="polite"
          >
            {status}
          </p>
        ) : null}
      </aside>

      <DragoverOverlay
        open={windowFileOver && images.length > 0 && active && !modalOpen}
        label={t("ws.drag.image")}
      />
    </div>
  );
}
