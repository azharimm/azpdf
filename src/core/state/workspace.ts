import type {
  PageId,
  PageItem,
  Rotation,
  Snapshot,
  WorkspaceState,
  WorkspaceStatus,
} from "./types";

/** Batas kedalaman undo/redo agar memori workspace tidak tumbuh tanpa batas. */
export const HISTORY_LIMIT = 50;

export type SelectMode = "replace" | "add" | "toggle";

export type WorkspaceAction =
  | { type: "add-docs"; docs: WorkspaceState["docs"]; pages: PageItem[] }
  | { type: "move"; ids: PageId[]; delta: -1 | 1 }
  | { type: "move-to"; ids: PageId[]; toIndex: number }
  | { type: "rotate"; ids: PageId[]; deg: 90 | -90 }
  | { type: "delete"; ids: PageId[] }
  | { type: "select"; ids: PageId[]; mode?: SelectMode }
  | { type: "select-all" }
  | { type: "clear-selection" }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset" }
  | { type: "set-status"; status: WorkspaceStatus };

export function createEmptyState(status: WorkspaceStatus = "empty"): WorkspaceState {
  return { docs: [], pages: [], selected: [], past: [], future: [], status };
}

export function normalizeRotation(value: number): Rotation {
  const n = ((Math.round(value / 90) * 90) % 360 + 360) % 360;
  return n as Rotation;
}

function snapshot(state: WorkspaceState): Snapshot {
  return { pages: state.pages, selected: state.selected };
}

function pushHistory(past: Snapshot[], snap: Snapshot): Snapshot[] {
  return [...past, snap].slice(-HISTORY_LIMIT);
}

function withHistory(
  state: WorkspaceState,
  pages: PageItem[],
  selected: PageId[],
): WorkspaceState {
  return {
    ...state,
    pages,
    selected,
    past: pushHistory(state.past, snapshot(state)),
    future: [],
  };
}

/**
 * Geser sekelompok halaman satu langkah. Untuk pilihan yang berurutan
 * (kasus umum tombol pindah), blok bergerak bersama. Mengembalikan `null`
 * bila tidak ada halaman yang bisa bergerak (sudah mentok).
 */
function moveBy(
  pages: PageItem[],
  ids: PageId[],
  delta: -1 | 1,
): PageItem[] | null {
  const selected = new Set(ids);
  if (selected.size === 0) return null;

  const result = pages.slice();

  if (delta < 0) {
    for (let i = 0; i < result.length; i++) {
      if (!selected.has(result[i].id)) continue;
      if (i === 0) return null;
      if (selected.has(result[i - 1].id)) continue;
      [result[i - 1], result[i]] = [result[i], result[i - 1]];
    }
  } else {
    for (let i = result.length - 1; i >= 0; i--) {
      if (!selected.has(result[i].id)) continue;
      if (i === result.length - 1) return null;
      if (selected.has(result[i + 1].id)) continue;
      [result[i + 1], result[i]] = [result[i], result[i + 1]];
    }
  }
  return result;
}

/** Pindahkan sekelompok halaman ke indeks tujuan (dipakai drag-and-drop). */
export function moveToIndex(
  pages: PageItem[],
  ids: PageId[],
  toIndex: number,
): PageItem[] {
  const selected = new Set(ids);
  if (selected.size === 0) return pages;
  const moving = pages.filter((p) => selected.has(p.id));
  const rest = pages.filter((p) => !selected.has(p.id));
  const clamped = Math.max(0, Math.min(toIndex, rest.length));
  return [...rest.slice(0, clamped), ...moving, ...rest.slice(clamped)];
}

export function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction,
): WorkspaceState {
  switch (action.type) {
    case "add-docs":
      return {
        ...state,
        docs: [...state.docs, ...action.docs],
        pages: [...state.pages, ...action.pages],
        past: pushHistory(state.past, snapshot(state)),
        future: [],
        status: "ready",
      };

    case "move": {
      const moved = moveBy(state.pages, action.ids, action.delta);
      if (!moved) return state;
      return withHistory(state, moved, state.selected);
    }

    case "move-to": {
      const moved = moveToIndex(state.pages, action.ids, action.toIndex);
      if (moved === state.pages) return state;
      return withHistory(state, moved, state.selected);
    }

    case "rotate": {
      const selected = new Set(action.ids);
      if (selected.size === 0) return state;
      const pages = state.pages.map((p) =>
        selected.has(p.id)
          ? { ...p, rotation: normalizeRotation(p.rotation + action.deg) }
          : p,
      );
      return withHistory(state, pages, state.selected);
    }

    case "delete": {
      const selected = new Set(action.ids);
      if (selected.size === 0) return state;
      const pages = state.pages.filter((p) => !selected.has(p.id));
      const nextSelected = state.selected.filter((id) => !selected.has(id));
      return withHistory(state, pages, nextSelected);
    }

    case "select": {
      const ids = action.ids;
      const mode = action.mode ?? "replace";
      if (mode === "replace") {
        return { ...state, selected: [...new Set(ids)] };
      }
      const current = new Set(state.selected);
      if (mode === "add") {
        for (const id of ids) current.add(id);
      } else {
        for (const id of ids) {
          if (current.has(id)) current.delete(id);
          else current.add(id);
        }
      }
      return { ...state, selected: [...current] };
    }

    case "select-all":
      return { ...state, selected: state.pages.map((p) => p.id) };

    case "clear-selection":
      return state.selected.length === 0 ? state : { ...state, selected: [] };

    case "undo": {
      if (state.past.length === 0) return state;
      const prev = state.past[state.past.length - 1];
      return {
        ...state,
        pages: prev.pages,
        selected: prev.selected,
        past: state.past.slice(0, -1),
        future: [snapshot(state), ...state.future].slice(0, HISTORY_LIMIT),
      };
    }

    case "redo": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        ...state,
        pages: next.pages,
        selected: next.selected,
        past: pushHistory(state.past, snapshot(state)),
        future: state.future.slice(1),
      };
    }

    case "reset":
      return createEmptyState("empty");

    case "set-status":
      return { ...state, status: action.status };

    default:
      return state;
  }
}
