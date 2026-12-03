import { describe, expect, it } from "vitest";
import { JobCancelledError, LatestJob, throwIfCancelled } from "./latest";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("LatestJob", () => {
  it("mengembalikan hasil pekerjaan yang masih terbaru", async () => {
    const job = new LatestJob();
    const value = await job.run(async () => 42);
    expect(value).toBe(42);
    expect(job.running).toBe(false);
  });

  it("membatalkan pekerjaan berjalan dan membuang hasilnya", async () => {
    const job = new LatestJob();
    const gate = deferred<string>();
    let sawAbort = false;

    const pending = job.run(async (signal) => {
      signal.addEventListener("abort", () => {
        sawAbort = true;
      });
      return gate.promise;
    });

    expect(job.running).toBe(true);
    job.cancel();
    expect(sawAbort).toBe(true);

    gate.resolve("terlambat");
    await expect(pending).resolves.toBeNull();
    expect(job.running).toBe(false);
  });

  it("pekerjaan baru mengalahkan yang lama; hasil lama tidak diterapkan", async () => {
    const job = new LatestJob();
    const first = deferred<string>();
    const second = deferred<string>();

    const a = job.run(() => first.promise);
    const b = job.run(() => second.promise);

    // Selesaikan yang lama lebih dulu, lalu yang baru.
    first.resolve("lama");
    second.resolve("baru");

    await expect(a).resolves.toBeNull();
    await expect(b).resolves.toBe("baru");
  });

  it("melempar error dari pekerjaan terbaru, tetapi menelan error basi", async () => {
    const job = new LatestJob();
    await expect(
      job.run(async () => {
        throw new Error("gagal nyata");
      }),
    ).rejects.toThrow("gagal nyata");

    const gate = deferred<void>();
    const stale = job.run(async () => {
      await gate.promise;
      throw new Error("gagal basi");
    });
    job.cancel();
    gate.resolve();
    await expect(stale).resolves.toBeNull();
  });

  it("throwIfCancelled melempar JobCancelledError saat signal dibatalkan", () => {
    const controller = new AbortController();
    expect(() => throwIfCancelled(controller.signal)).not.toThrow();
    controller.abort();
    expect(() => throwIfCancelled(controller.signal)).toThrow(JobCancelledError);
  });
});
