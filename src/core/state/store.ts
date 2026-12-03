import { Store } from "@tanstack/store";
import { useStore } from "@tanstack/react-store";
import type { WorkspaceState } from "./types";
import {
  createEmptyState,
  workspaceReducer,
  type WorkspaceAction,
} from "./workspace";

/** Store tunggal workspace. Sesi berakhir saat reload; tidak ada persistensi konten. */
export const workspaceStore = new Store<WorkspaceState>(createEmptyState());

export function dispatch(action: WorkspaceAction): void {
  workspaceStore.setState((state) => workspaceReducer(state, action));
}

/** Hook React untuk membaca irisan state workspace. */
export function useWorkspace<T>(selector: (state: WorkspaceState) => T): T {
  return useStore(workspaceStore, selector);
}

export function replaceWorkspace(next: WorkspaceState): void {
  workspaceStore.setState(() => next);
}
