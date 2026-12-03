/**
 * Penjaga hasil kedaluwarsa untuk pekerjaan async yang bisa dibatalkan (F14).
 *
 * Kasus yang dijaga: pengguna menekan "Batalkan", atau memulai pekerjaan baru
 * (mis. mengganti berkas) sebelum pekerjaan lama selesai. Pekerjaan lama bisa
 * tetap selesai di latar; `LatestJob.run` mengembalikan `null` dalam kasus itu
 * sehingga pemanggil TIDAK menerapkan hasil basi ke UI/state. Pembatalan juga
 * memberi `AbortSignal` agar pekerjaan bisa berhenti lebih awal bila mau.
 */
export class JobCancelledError extends Error {
  constructor(message = "Pekerjaan dibatalkan.") {
    super(message);
    this.name = "JobCancelledError";
  }
}

/** Lempar bila signal sudah dibatalkan (dipanggil di titik aman pekerjaan). */
export function throwIfCancelled(signal: AbortSignal): void {
  if (signal.aborted) throw new JobCancelledError();
}

export class LatestJob {
  private seq = 0;
  private controller: AbortController | null = null;

  /** Ada pekerjaan terbaru yang belum selesai? */
  get running(): boolean {
    return this.controller !== null && !this.controller.signal.aborted;
  }

  /** Batalkan pekerjaan berjalan dan tandai hasilnya sebagai kedaluwarsa. */
  cancel(): void {
    this.seq += 1;
    this.controller?.abort();
    this.controller = null;
  }

  /**
   * Jalankan `work` sebagai pekerjaan terbaru. Pekerjaan sebelumnya dibatalkan.
   * Mengembalikan `null` bila hasil sudah kedaluwarsa (dibatalkan/dikalahkan),
   * dan melempar ulang hanya error dari pekerjaan yang masih terbaru.
   */
  async run<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T | null> {
    this.cancel();
    const token = this.seq;
    const controller = new AbortController();
    this.controller = controller;
    try {
      const value = await work(controller.signal);
      return token === this.seq && !controller.signal.aborted ? value : null;
    } catch (error) {
      const stale = token !== this.seq || controller.signal.aborted;
      if (stale || error instanceof JobCancelledError) return null;
      throw error;
    } finally {
      if (token === this.seq) this.controller = null;
    }
  }
}
