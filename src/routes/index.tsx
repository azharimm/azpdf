import { Link, createFileRoute } from "@tanstack/react-router";
import { DEVICE_LIMITS, formatBytes } from "../core/limits";
import { Logo } from "../ui/Logo";
import { OfflineBadge } from "../ui/OfflineBadge";
import { ThemeToggle } from "../ui/ThemeToggle";

export const Route = createFileRoute("/")({ component: Home });

interface ActionDef {
  key: "gabung" | "ambil" | "atur" | "gambar";
  title: string;
  desc: string;
  glyph: string;
}

const ACTIONS: ActionDef[] = [
  {
    key: "gabung",
    title: "Gabung PDF",
    desc: "Satukan beberapa PDF menjadi satu dokumen.",
    glyph: "＋",
  },
  {
    key: "ambil",
    title: "Ambil Halaman",
    desc: "Pilih halaman atau rentang menjadi PDF baru.",
    glyph: "✂",
  },
  {
    key: "atur",
    title: "Atur Halaman",
    desc: "Susun ulang, putar, dan hapus halaman.",
    glyph: "⇅",
  },
  {
    key: "gambar",
    title: "Gambar ke PDF",
    desc: "Ubah JPEG/PNG menjadi satu PDF.",
    glyph: "▣",
  },
];

function Home() {
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-10 flex items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <OfflineBadge className="hidden sm:inline-flex" />
          <Link
            to="/privacy"
            className="rounded-md px-2.5 py-1.5 text-sm text-ink-soft hover:text-ink"
          >
            Privasi &amp; Offline
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <section className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Rapikan PDF, simpan hasilnya, tetap di perangkatmu.
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-soft">
          AzPDF mengolah dokumen langsung di browser — tanpa akun, tanpa unggah
          berkas. Pilih file, rapikan halaman, lalu ekspor salinan baru tanpa
          menimpa file sumber.
        </p>
      </section>

      <section aria-label="Aksi cepat" className="grid gap-3 sm:grid-cols-2">
        {ACTIONS.map((action) => (
          <Link
            key={action.key}
            to="/workspace"
            search={{ aksi: action.key }}
            className="group flex items-start gap-3 rounded-lg border border-line bg-card p-4 transition-colors hover:border-accent"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-rail text-lg text-accent"
            >
              {action.glyph}
            </span>
            <span>
              <span className="block font-semibold text-ink">{action.title}</span>
              <span className="mt-0.5 block text-sm text-ink-soft">{action.desc}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="mt-10 grid gap-3 sm:grid-cols-2" aria-label="Batas perangkat">
        <div className="rounded-lg border border-line bg-card p-4">
          <h2 className="text-sm font-semibold text-ink">Batas awal — Desktop</h2>
          <p className="mt-1 font-mono text-xs tabular-nums text-ink-soft">
            {DEVICE_LIMITS.desktop.maxFiles} file • {DEVICE_LIMITS.desktop.maxPages} hal •{" "}
            {formatBytes(DEVICE_LIMITS.desktop.maxTotalBytes)}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-card p-4">
          <h2 className="text-sm font-semibold text-ink">Batas awal — Mobile</h2>
          <p className="mt-1 font-mono text-xs tabular-nums text-ink-soft">
            {DEVICE_LIMITS.mobile.maxFiles} file • {DEVICE_LIMITS.mobile.maxPages} hal •{" "}
            {formatBytes(DEVICE_LIMITS.mobile.maxTotalBytes)}
          </p>
        </div>
      </section>

      <p className="mt-6 text-xs text-ink-soft">
        Impor, penyusunan ulang, dan ekspor PDF berjalan sepenuhnya di browser.
        Angka batas di atas masih usulan sampai Phase 0 membuktikannya.
      </p>
    </main>
  );
}
