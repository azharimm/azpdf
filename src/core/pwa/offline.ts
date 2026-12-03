import { registerSW } from "virtual:pwa-register";

/**
 * Status offline yang faktual (Phase 4 / F13).
 *
 * "Siap offline" hanya menyala setelah service worker selesai memasang
 * precache Workbox — bukan sekadar karena ada `serviceWorker` di browser.
 * Sumbernya: callback `onOfflineReady` Workbox, atau (pada kunjungan
 * berikutnya) bukti precache benar-benar ada di Cache Storage.
 */
export type OfflineState = "unsupported" | "preparing" | "ready" | "error";

export interface PwaStatus {
  offline: OfflineState;
  /** Ada versi baru yang menunggu untuk diaktifkan. */
  needRefresh: boolean;
}

let status: PwaStatus = { offline: "preparing", needRefresh: false };
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function setStatus(patch: Partial<PwaStatus>): void {
  status = { ...status, ...patch };
  emit();
}

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPwaStatus(): PwaStatus {
  return status;
}

let updateServiceWorker: ((reloadPage?: boolean) => Promise<void>) | undefined;

/** Ada entri precache Workbox? Bukti bahwa aset inti sudah tersimpan. */
async function hasCachedAssets(): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  try {
    for (const key of await caches.keys()) {
      if (!/precache/i.test(key)) continue;
      const cache = await caches.open(key);
      if ((await cache.keys()).length > 0) return true;
    }
  } catch {
    // Storage diblokir (mis. mode privat ketat): anggap belum siap.
  }
  return false;
}

export function initPwa(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    setStatus({ offline: "unsupported" });
    return;
  }

  setStatus({ offline: "preparing" });

  updateServiceWorker = registerSW({
    immediate: true,
    onOfflineReady() {
      setStatus({ offline: "ready" });
    },
    onNeedRefresh() {
      setStatus({ needRefresh: true });
    },
    onRegisterError() {
      setStatus({ offline: "error" });
    },
  });

  // Kunjungan berikutnya: service worker sudah aktif sehingga `onOfflineReady`
  // tidak dipanggil lagi. Verifikasi langsung ke Cache Storage.
  void navigator.serviceWorker.ready
    .then(() => hasCachedAssets())
    .then((cached) => {
      if (cached) setStatus({ offline: "ready" });
    })
    .catch(() => {
      /* belum ada registrasi aktif; biarkan status apa adanya */
    });
}

/** Terapkan versi baru: kirim skipWaiting lalu muat ulang. */
export async function applyPwaUpdate(): Promise<void> {
  await updateServiceWorker?.(true);
}
