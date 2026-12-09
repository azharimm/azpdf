import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  FileDown,
  LoaderCircle,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Scissors,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { LanguageSwitch } from "../ui/LanguageSwitch";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { Progress } from "../ui/Progress";
import { Segmented } from "../ui/Segmented";
import { StatusBadge } from "../ui/StatusBadge";
import { StickyNav } from "../ui/StickyNav";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useToast } from "../ui/Toaster";

export const Route = createFileRoute("/kit")({
  component: KitPage,
});

const SWATCHES: { name: string; varName: string }[] = [
  { name: "canvas", varName: "--az-canvas" },
  { name: "card", varName: "--az-card" },
  { name: "card-2", varName: "--az-card-2" },
  { name: "rail", varName: "--az-rail" },
  { name: "line", varName: "--az-line" },
  { name: "line-strong", varName: "--az-line-strong" },
  { name: "ink", varName: "--az-ink" },
  { name: "ink-soft", varName: "--az-ink-soft" },
  { name: "accent", varName: "--az-accent" },
  { name: "accent-2", varName: "--az-accent-2" },
  { name: "accent-3", varName: "--az-accent-3" },
  { name: "accent-soft", varName: "--az-accent-soft" },
  { name: "ok", varName: "--az-ok" },
  { name: "warn", varName: "--az-warn" },
  { name: "danger", varName: "--az-danger" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-line py-8">
      <h2 className="mb-5 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
        {title}
      </h2>
      {children}
    </section>
  );
}

function KitPage() {
  const [tab, setTab] = useState<"pdf" | "image">("pdf");
  const [modal, setModal] = useState(false);
  const [demoProgress, setDemoProgress] = useState(false);
  const toast = useToast();

  return (
    <>
      <StickyNav solid>
        <span className="text-[15px] font-extrabold tracking-tight text-ink">AzPDF</span>
        <span className="badge mono hide-sm">UI kit</span>
        <nav className="nav-links">
          <a className="navlink" href="/">
            Landing
          </a>
          <a className="navlink" href="/workspace">
            Workspace
          </a>
          <LanguageSwitch />
          <ThemeToggle />
        </nav>
      </StickyNav>

      <main id="main" className="mx-auto max-w-[1180px] px-6 pb-24">
        <header className="pb-6 pt-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Fondasi UI AzPDF
          </h1>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Pratinjau token dan primitif Fase 1. Halaman internal untuk memverifikasi
            paritas dengan paket desain sebelum layar dibangun ulang.
          </p>
        </header>

        <Section title="Colour tokens">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.varName}
                className="overflow-hidden rounded-lg border border-line bg-card"
              >
                <div
                  className="h-14"
                  style={{ background: `var(${swatch.varName})` }}
                  aria-hidden="true"
                />
                <div className="mono px-2.5 py-2 text-[11px] text-ink-soft">{swatch.name}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Type">
          <div className="space-y-3">
            <p className="text-4xl font-extrabold tracking-tight text-ink">
              Rapikan PDF, simpan hasilnya.
            </p>
            <p className="text-lg font-bold text-ink">Aksi cepat</p>
            <p className="text-ink-soft">AzPDF mengolah dokumen langsung di browser.</p>
            <p className="mono text-sm text-ink-soft">20 file • 200 hal • 100.0 MB</p>
            <p className="text-xs text-ink-soft">
              Plus Jakarta Sans 800/700/600/400 · JetBrains Mono 400–600
            </p>
          </div>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" icon={<FileDown size={16} />}>
              Ekspor PDF
            </Button>
            <Button icon={<Plus size={16} />}>Tambah PDF</Button>
            <Button variant="ghost">Pilih semua</Button>
            <Button variant="danger" icon={<Trash2 size={16} />}>
              Hapus pilihan
            </Button>
            <Button variant="on" icon={<Scissors size={16} />}>
              Ekstrak rentang
            </Button>
            <Button variant="primary" disabled>
              Ekspor PDF
            </Button>
            <Button size="sm" icon={<RotateCw size={15} />}>
              +90°
            </Button>
            <IconButton label="Putar kiri">
              <RotateCcw size={16} />
            </IconButton>
            <IconButton label="Hapus" variant="danger">
              <X size={16} />
            </IconButton>
          </div>
        </Section>

        <Section title="Badges, theme, chips">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone="ok" icon={<Check size={13} />}>
              Siap offline
            </StatusBadge>
            <StatusBadge tone="warn" icon={<LoaderCircle size={13} />}>
              Offline belum siap
            </StatusBadge>
            <StatusBadge tone="neutral" icon={<Minus size={13} />}>
              Offline tidak didukung
            </StatusBadge>
            <StatusBadge tone="warn" icon={<TriangleAlert size={13} />}>
              Offline gagal disiapkan
            </StatusBadge>
            <ThemeToggle />
            <span className="chip">
              <i style={{ "--c": "#dc2626" } as CSSProperties} />
              <span>contoh-dokumen.pdf · hal 1</span>
            </span>
            <span className="chip">
              <i style={{ "--c": "#2563eb" } as CSSProperties} />
              <span>lampiran-contoh.pdf · hal 2</span>
            </span>
            <span className="mono text-[13px] text-ink-soft">2 file • 6 hal • 1.6 MB</span>
          </div>
        </Section>

        <Section title="Segmented + language switch">
          <div className="flex flex-wrap items-center gap-4">
            <Segmented
              ariaLabel="Mode proyek"
              value={tab}
              onChange={setTab}
              options={[
                { value: "pdf", label: "Proyek PDF" },
                { value: "image", label: "Proyek Gambar ke PDF" },
              ]}
            />
            <LanguageSwitch />
          </div>
        </Section>

        <Section title="Fields">
          <div className="grid max-w-xl gap-4">
            <Field label="Nama berkas hasil" htmlFor="kit-name">
              <Input id="kit-name" defaultValue="dokumen-rapi.pdf" />
            </Field>
            <Field label="Rentang halaman" htmlFor="kit-range">
              <Input id="kit-range" className="mono" error defaultValue="1-3, 9" />
            </Field>
          </div>
        </Section>

        <Section title="Progress">
          <div className="max-w-xl space-y-4">
            <Progress label="Membaca PDF…" />
            {demoProgress ? (
              <Button size="sm" variant="ghost" onClick={() => setDemoProgress(false)}>
                Sembunyikan bar
              </Button>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setDemoProgress(true)}>
                Tampilkan bar
              </Button>
            )}
          </div>
        </Section>

        <Section title="Feedback">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => toast("6 halaman ditambahkan", { variant: "ok" })}>
              Toast sukses
            </Button>
            <Button
              onClick={() =>
                toast("2 halaman dihapus", { action: "Undo", onAction: () => {} })
              }
            >
              Toast + Undo
            </Button>
            <Button
              variant="danger"
              onClick={() => toast("Gagal membaca dokumen", { variant: "err" })}
            >
              Toast error
            </Button>
            <Button onClick={() => setModal(true)}>Buka dialog</Button>
          </div>
        </Section>
      </main>

      <Modal open={modal} onClose={() => setModal(false)} title="Dialog contoh" width="sm" alert>
        <p className="text-sm text-ink-soft">
          Ini dialog dasar dengan transisi spring. Di layar kecil tampil sebagai bottom sheet.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => setModal(false)}>Batal</Button>
          <Button variant="primary" onClick={() => setModal(false)}>
            Setuju
          </Button>
        </div>
      </Modal>
    </>
  );
}
