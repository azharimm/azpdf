import { describe, expect, it } from "vitest";
import type { PageItem, WorkspaceState } from "./types";
import {
  createEmptyState,
  moveToIndex,
  normalizeRotation,
  workspaceReducer,
} from "./workspace";

function makePages(count: number): PageItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    sourceDocId: "doc-0",
    sourcePageIndex: index,
    rotation: 0 as const,
  }));
}

function readyState(count: number): WorkspaceState {
  const pages = makePages(count);
  return {
    docs: [
      {
        id: "doc-0",
        name: "a.pdf",
        pageCount: count,
        sizeBytes: 1,
        colorIndex: 0,
        bytes: new ArrayBuffer(0),
      },
    ],
    pages,
    selected: [],
    past: [],
    future: [],
    status: "ready",
  };
}

describe("normalizeRotation", () => {
  it("mengakumulasi modulo 360", () => {
    expect(normalizeRotation(90)).toBe(90);
    expect(normalizeRotation(360)).toBe(0);
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(-450)).toBe(270);
  });
});

describe("workspaceReducer — rotasi", () => {
  it("menjumlahkan rotasi berulang dan menyimpannya sebagai kelipatan 90", () => {
    let state = readyState(2);
    state = workspaceReducer(state, { type: "rotate", ids: ["p0"], deg: 90 });
    state = workspaceReducer(state, { type: "rotate", ids: ["p0"], deg: 90 });
    state = workspaceReducer(state, { type: "rotate", ids: ["p0"], deg: 90 });
    state = workspaceReducer(state, { type: "rotate", ids: ["p0"], deg: 90 });
    expect(state.pages[0].rotation).toBe(0);
    expect(state.pages[1].rotation).toBe(0);
  });
});

describe("workspaceReducer — hapus & undo/redo", () => {
  it("menghapus halaman dan memulihkannya lewat undo, lalu redo", () => {
    let state = readyState(3);
    state = workspaceReducer(state, { type: "delete", ids: ["p1"] });
    expect(state.pages.map((p) => p.id)).toEqual(["p0", "p2"]);

    state = workspaceReducer(state, { type: "undo" });
    expect(state.pages.map((p) => p.id)).toEqual(["p0", "p1", "p2"]);

    state = workspaceReducer(state, { type: "redo" });
    expect(state.pages.map((p) => p.id)).toEqual(["p0", "p2"]);
  });

  it("menghapus cabang redo setelah aksi baru", () => {
    let state = readyState(3);
    state = workspaceReducer(state, { type: "delete", ids: ["p0"] });
    state = workspaceReducer(state, { type: "undo" });
    expect(state.future).toHaveLength(1);
    state = workspaceReducer(state, { type: "rotate", ids: ["p1"], deg: 90 });
    expect(state.future).toHaveLength(0);
  });
});

describe("workspaceReducer — urut ulang", () => {
  it("menggeser sekelompok halaman satu langkah", () => {
    let state = readyState(4);
    state = workspaceReducer(state, { type: "select", ids: ["p1", "p2"] });
    state = workspaceReducer(state, { type: "move", ids: ["p1", "p2"], delta: 1 });
    expect(state.pages.map((p) => p.id)).toEqual(["p0", "p3", "p1", "p2"]);
  });

  it("moveToIndex menyusun ulang berdasarkan indeks sisa", () => {
    const pages = makePages(4);
    expect(moveToIndex(pages, ["p0"], 2).map((p) => p.id)).toEqual([
      "p1",
      "p2",
      "p0",
      "p3",
    ]);
  });
});

describe("workspaceReducer — seleksi & reset", () => {
  it("toggle menambah dan menghapus keanggotaan", () => {
    let state = readyState(2);
    state = workspaceReducer(state, { type: "select", ids: ["p0"], mode: "toggle" });
    expect(state.selected).toEqual(["p0"]);
    state = workspaceReducer(state, { type: "select", ids: ["p0"], mode: "toggle" });
    expect(state.selected).toEqual([]);
  });

  it("reset mengembalikan state kosong", () => {
    let state = readyState(2);
    state = workspaceReducer(state, { type: "reset" });
    expect(state).toEqual(createEmptyState("empty"));
  });
});
