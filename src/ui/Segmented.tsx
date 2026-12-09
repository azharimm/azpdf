import { useEffect, useRef, useState, type ReactNode } from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel?: string;
  className?: string;
  /** Awalan ID untuk tab agar bisa ditautkan dengan `role="tabpanel"`. */
  idPrefix?: string;
  /** Peta nilai tab ke ID elemen panel (`aria-controls`). */
  panelIds?: Partial<Record<T, string>>;
}

/**
 * Tab bergaya `.seg` dengan pil yang meluncur (spring). Dipakai untuk tab mode
 * proyek dan switch bahasa. Mendukung navigasi panah WAI-ARIA (`ArrowLeft`,
 * `ArrowRight`, `Home`, `End`) dan roving tabindex.
 */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className = "",
  idPrefix,
  panelIds,
}: SegmentedProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const update = () => {
      const active = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      if (!active) {
        setPill(null);
        return;
      }
      setPill({ left: active.offsetLeft, width: active.offsetWidth });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [value, options]);

  const focusTab = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[index]?.focus();
  };

  return (
    <div ref={listRef} className={`seg ${className}`} role="tablist" aria-label={ariaLabel}>
      {pill ? <span className="pill" aria-hidden="true" style={{ left: pill.left, width: pill.width }} /> : null}
      {options.map((option, index) => {
        const selected = option.value === value;
        const tabId = idPrefix ? `${idPrefix}-tab-${option.value}` : undefined;
        const controls = panelIds?.[option.value];
        return (
          <button
            key={option.value}
            id={tabId}
            type="button"
            role="tab"
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            aria-controls={controls}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              let nextIndex = -1;
              if (event.key === "ArrowRight") nextIndex = (index + 1) % options.length;
              else if (event.key === "ArrowLeft")
                nextIndex = (index - 1 + options.length) % options.length;
              else if (event.key === "Home") nextIndex = 0;
              else if (event.key === "End") nextIndex = options.length - 1;
              if (nextIndex < 0) return;
              event.preventDefault();
              onChange(options[nextIndex].value);
              focusTab(nextIndex);
            }}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
