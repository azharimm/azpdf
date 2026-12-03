import { describe, expect, it } from "vitest";
import { LruCache } from "./lru";

describe("LruCache", () => {
  it("membuang entri terlama saat melebihi kapasitas", () => {
    const cache = new LruCache<number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);
    expect(cache.has("a")).toBe(false);
    expect(cache.get("b")).toBe(2);
    expect(cache.get("c")).toBe(3);
    expect(cache.size).toBe(2);
  });

  it("get menyegarkan posisi sehingga entri itu tidak dibuang", () => {
    const cache = new LruCache<number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    expect(cache.get("a")).toBe(1); // "a" jadi terbaru
    cache.set("c", 3);
    expect(cache.has("b")).toBe(false);
    expect(cache.get("a")).toBe(1);
    expect(cache.get("c")).toBe(3);
  });

  it("menjaga kapasitas minimal 1 dan mendukung delete/clear", () => {
    const cache = new LruCache<number>(0);
    cache.set("a", 1);
    cache.set("b", 2);
    expect(cache.size).toBe(1);
    expect(cache.get("b")).toBe(2);
    cache.delete("b");
    expect(cache.has("b")).toBe(false);
    cache.set("c", 3);
    cache.clear();
    expect(cache.size).toBe(0);
  });
});
