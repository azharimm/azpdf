/**
 * Model data proyek "Gambar ke PDF" (Phase 3).
 *
 * Satu gambar = satu halaman. Byte yang disimpan sudah dinormalisasi di
 * `decode.ts`: orientasi EXIF diterapkan dan transparansi PNG dikomposit ke
 * putih, sehingga lapisan PDF cukup menempelkannya tanpa logika khusus.
 */

export type DecodedImageMime = "image/jpeg" | "image/png";

export interface DecodedImage {
  id: string;
  /** Nama file asli, untuk ditampilkan dan dipakai sebagai nama output. */
  name: string;
  mime: DecodedImageMime;
  /** Byte gambar yang sudah dinormalisasi (siap ditempelkan ke PDF). */
  bytes: ArrayBuffer;
  /** Lebar piksel setelah orientasi EXIF diterapkan. */
  width: number;
  /** Tinggi piksel setelah orientasi EXIF diterapkan. */
  height: number;
}
