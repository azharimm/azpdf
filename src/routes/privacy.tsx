import { ArrowLeft } from "lucide-react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Logo } from "../ui/Logo";

export const Route = createFileRoute("/privacy")({ component: Privacy });

const POINTS: { title: string; body: string }[] = [
  {
    title: "Diproses di perangkatmu",
    body: "Isi PDF, gambar, dan nama file tidak dikirim ke server AzPDF. Tidak ada akun, unggahan, telemetry, atau analytics yang memuat dokumenmu.",
  },
  {
    title: "Tidak ada simpan otomatis konten",
    body: "Isi dokumen hanya hidup selama sesi aplikasi. Menutup atau memuat ulang halaman mengakhiri sesi; AzPDF tidak menulis dokumen ke localStorage, IndexedDB, atau cache.",
  },
  {
    title: "Metadata jaringan tetap ada",
    body: "Hosting tetap menerima metadata request biasa seperti alamat IP dan waktu akses saat memuat halaman. Itu bukan isi dokumenmu, tetapi juga bukan berarti nol metadata.",
  },
  {
    title: "Bukan alat sanitasi",
    body: "Menyimpan ulang atau menghapus halaman tidak menjamin seluruh metadata, lampiran, atau informasi tersembunyi hilang. AzPDF bukan alat redaction.",
  },
  {
    title: "Status offline yang jujur",
    body: "Setelah seluruh aset selesai di-cache, indikator “Siap offline” menyala dan alur inti tetap berjalan tanpa jaringan. Sebelum itu, statusnya tetap “Offline belum siap”.",
  },
];

function Privacy() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <Link to="/" aria-label="Kembali ke beranda AzPDF">
          <Logo />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-3 py-1.5 text-sm text-ink-soft hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Beranda
        </Link>
      </header>

      <h1 className="text-2xl font-bold text-ink">Privasi &amp; Offline</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Janji produk AzPDF: rapikan PDF-mu, simpan hasilnya, dan tetap di
        perangkatmu.
      </p>

      <dl className="mt-6 space-y-4">
        {POINTS.map((point) => (
          <div key={point.title} className="rounded-lg border border-line bg-card p-4">
            <dt className="font-semibold text-ink">{point.title}</dt>
            <dd className="mt-1 text-sm text-ink-soft">{point.body}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
