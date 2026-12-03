import { useSyncExternalStore } from "react";
import { getPwaStatus, subscribePwa, type PwaStatus } from "./offline";

/** Baca status PWA (offline + update) dengan aman untuk SSR/prerender. */
export function usePwaStatus(): PwaStatus {
  return useSyncExternalStore(subscribePwa, getPwaStatus, getPwaStatus);
}
