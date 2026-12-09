import { CircleCheck, TriangleAlert } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ToastVariant = "default" | "ok" | "err";

export interface ToastOptions {
  variant?: ToastVariant;
  /** Ikon sendiri; `null` untuk tanpa ikon. */
  icon?: ReactNode | null;
  /** Label tombol aksi (mis. "Undo"). */
  action?: string;
  onAction?: () => void;
  duration?: number;
  /** Bila true, toast bertahan sampai aksi/ditutup manual. */
  sticky?: boolean;
}

interface ToastItem {
  id: number;
  message: ReactNode;
  options: ToastOptions;
  leaving?: boolean;
}

type ToastFn = (message: ReactNode, options?: ToastOptions) => void;

const ToastContext = createContext<ToastFn | null>(null);

/** Menyediakan `useToast()` + wadah `.toasts` di render tree. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
    );
    window.setTimeout(
      () => setItems((current) => current.filter((item) => item.id !== id)),
      300,
    );
  }, []);

  const push = useCallback<ToastFn>(
    (message, options = {}) => {
      const id = ++counter.current;
      setItems((current) => [...current, { id, message, options }].slice(-3));
      if (!options.sticky) {
        window.setTimeout(() => dismiss(id), options.duration ?? 3600);
      }
    },
    [dismiss],
  );

  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((item) => {
          const variant = item.options.variant ?? "default";
          const icon =
            item.options.icon === null
              ? null
              : (item.options.icon ??
                (variant === "err" ? (
                  <TriangleAlert size={18} />
                ) : variant === "ok" ? (
                  <CircleCheck size={18} />
                ) : null));
          const duration = item.options.duration ?? 3600;
          return (
            <div key={item.id} className={`toast ${item.leaving ? "out" : ""}`}>
              {icon ? (
                <span className={variant === "err" ? "t-err" : "t-ok"} aria-hidden="true">
                  {icon}
                </span>
              ) : null}
              <span className="grow">{item.message}</span>
              {item.options.action ? (
                <button
                  type="button"
                  className="tbtn"
                  onClick={() => {
                    item.options.onAction?.();
                    dismiss(item.id);
                  }}
                >
                  {item.options.action}
                </button>
              ) : null}
              {item.options.sticky ? null : (
                <i className="bar" aria-hidden="true" style={{ animationDuration: `${duration}ms` }} />
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastFn {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  return context;
}
