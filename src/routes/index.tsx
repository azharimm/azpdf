import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpDown,
  CloudOff,
  Database,
  FilePlus,
  HardDrive,
  Image as ImageIcon,
  Info,
  Monitor,
  Scissors,
  Smartphone,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import { DEVICE_LIMITS, formatBytes } from "../core/limits";
import { useLocale, type MessageKey } from "../core/i18n";
import { Logo } from "../ui/Logo";
import { LanguageSwitch } from "../ui/LanguageSwitch";
import { OfflineBadge } from "../ui/OfflineBadge";
import { StickyNav } from "../ui/StickyNav";
import { ThemeToggle } from "../ui/ThemeToggle";
import { HeroDemo } from "../features/landing/HeroDemo";
import { photoSvg } from "../features/landing/art";

export const Route = createFileRoute("/")({ component: Home });

function prefersReduced(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document.documentElement.classList.contains("rm") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Tampilkan `.rv` saat masuk viewport (paritas `AZ.reveal`); langsung bila gerak dikurangi. */
function useRevealOnScroll() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in)"));
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("in");
          io.unobserve(en.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Pisahkan teks menjadi kata ber-`--i` untuk animasi masuk judul (tetap <em>). */
function Words({ text, offset = 0 }: { text: string; offset?: number }) {
  const nodes: ReactNode[] = [];
  text.split(" ").forEach((word, i) => {
    if (i) nodes.push(" ");
    nodes.push(
      <span key={i} className="w" style={{ "--i": offset + i } as CSSProperties}>
        {word}
      </span>,
    );
  });
  return <>{nodes}</>;
}

/** Angka ber-count-up saat masuk viewport; lompat ke nilai akhir bila gerak dikurangi. */
function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) {
      setValue(to);
      return;
    }
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting || started) return;
          started = true;
          io.unobserve(en.target);
          const t0 = performance.now();
          const D = 1100;
          const step = (now: number) => {
            const k = Math.min(1, (now - t0) / D);
            const eased = 1 - Math.pow(1 - k, 3);
            setValue(to * eased);
            if (k < 1) raf = requestAnimationFrame(step);
          };
          raf = requestAnimationFrame(step);
        });
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <b ref={ref} className="mono">
      {value.toFixed(decimals)}
    </b>
  );
}

const PRIV_POINTS: { icon: ReactNode; titleKey: MessageKey; bodyKey: MessageKey }[] = [
  { icon: <HardDrive className="ic" />, titleKey: "landing.priv.p1.title", bodyKey: "landing.priv.p1.body" },
  { icon: <Database className="ic" />, titleKey: "landing.priv.p2.title", bodyKey: "landing.priv.p2.body" },
  { icon: <Info className="ic" />, titleKey: "landing.priv.p3.title", bodyKey: "landing.priv.p3.body" },
  { icon: <TriangleAlert className="ic" />, titleKey: "landing.priv.p4.title", bodyKey: "landing.priv.p4.body" },
  { icon: <WifiOff className="ic" />, titleKey: "landing.priv.p5.title", bodyKey: "landing.priv.p5.body" },
];

const pushSpotlight = (e: PointerEvent<HTMLAnchorElement>) => {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

function Home() {
  const { t } = useLocale();
  useRevealOnScroll();

  // `?rm=1` menambahkan .rm ke <html>, sama seperti halaman statis paket desain.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("rm") === "1") {
      document.documentElement.classList.add("rm");
    }
  }, []);

  const h1a = t("landing.hero.h1a");
  const h1b = t("landing.hero.h1b");
  const wordsOffset = h1a.split(" ").length;

  const desktop = DEVICE_LIMITS.desktop;
  const mobile = DEVICE_LIMITS.mobile;
  const rawLimits = (profile: { maxFiles: number; maxPages: number; maxTotalBytes: number }) =>
    `${profile.maxFiles} ${t("landing.limits.unit.file")} • ${profile.maxPages} ${t(
      "landing.limits.unit.page",
    )} • ${formatBytes(profile.maxTotalBytes)}`;

  return (
    <div className="landing">
      <StickyNav>
        <Link to="/" className="brand" aria-label="AzPDF">
          <Logo withWordmark={false} />
          <span>AzPDF</span>
        </Link>
        <nav className="nav-links" aria-label={t("landing.nav.aria")}>
          <span className="hide-sm">
            <OfflineBadge />
          </span>
          <Link to="/privacy" className="navlink">
            {t("nav.privacy")}
          </Link>
          <LanguageSwitch />
          <ThemeToggle />
        </nav>
      </StickyNav>

      <main id="main">
        <section className="hero">
          <div className="hero-bg" aria-hidden="true">
            <div className="blob b1" />
            <div className="blob b2" />
            <div className="gridlines" />
          </div>
          <div className="hero-in">
            <div className="hero-copy">
              <h1 className="h1">
                <Words text={h1a} /> <em><Words text={h1b} offset={wordsOffset} /></em>
              </h1>
              <p className="lead rv" style={{ "--d": ".35s" } as CSSProperties}>
                {t("landing.hero.lead")}
              </p>
              <div className="cta rv" style={{ "--d": ".5s" } as CSSProperties}>
                <Link to="/workspace" search={{ aksi: "gabung" }} className="btn primary lg">
                  <FilePlus className="ic" />
                  {t("landing.hero.cta.merge")}
                </Link>
                <Link to="/workspace" search={{ aksi: "gambar" }} className="btn lg">
                  <ImageIcon className="ic" />
                  {t("landing.hero.cta.image")}
                </Link>
              </div>
              <ul className="facts rv" style={{ "--d": ".65s" } as CSSProperties} aria-label={t("landing.facts.aria")}>
                <li>
                  <Monitor className="ic" />
                  <span>{t("landing.facts.desktop")}</span>
                  <b className="mono">{rawLimits(desktop)}</b>
                </li>
                <li>
                  <Smartphone className="ic" />
                  <span>{t("landing.facts.mobile")}</span>
                  <b className="mono">{rawLimits(mobile)}</b>
                </li>
              </ul>
            </div>
            <HeroDemo />
          </div>
        </section>

        <section className="sec" aria-labelledby="aksi-h">
          <div className="sec-in">
            <h2 className="h2 rv" id="aksi-h">
              {t("landing.actions.title")}
            </h2>
            <div className="actions">
              <Link
                to="/workspace"
                search={{ aksi: "gabung" }}
                className="act rv"
                style={{ "--d": "0s" } as CSSProperties}
                onPointerMove={pushSpotlight}
              >
                <div className="viz v-merge" aria-hidden="true">
                  <i className="s a" />
                  <i className="s a2" />
                  <i className="s b" />
                  <i className="s b2" />
                </div>
                <span className="act-ic"><FilePlus className="ic" /></span>
                <h3>{t("landing.act.merge.title")}</h3>
                <p>{t("landing.act.merge.desc")}</p>
                <span className="go"><ArrowRight className="ic" /></span>
              </Link>
              <Link
                to="/workspace"
                search={{ aksi: "ambil" }}
                className="act rv"
                style={{ "--d": ".08s" } as CSSProperties}
                onPointerMove={pushSpotlight}
              >
                <div className="viz v-take" aria-hidden="true">
                  <div className="row">
                    <i /><i /><i /><i /><i />
                  </div>
                  <span className="mono rng">1-3, 5</span>
                </div>
                <span className="act-ic"><Scissors className="ic" /></span>
                <h3>{t("landing.act.take.title")}</h3>
                <p>{t("landing.act.take.desc")}</p>
                <span className="go"><ArrowRight className="ic" /></span>
              </Link>
              <Link
                to="/workspace"
                search={{ aksi: "atur" }}
                className="act rv"
                style={{ "--d": ".16s" } as CSSProperties}
                onPointerMove={pushSpotlight}
              >
                <div className="viz v-arr" aria-hidden="true">
                  <i className="p1" /><i className="p2" /><i className="p3" />
                  <i className="p4"><b>✕</b></i>
                </div>
                <span className="act-ic"><ArrowUpDown className="ic" /></span>
                <h3>{t("landing.act.arrange.title")}</h3>
                <p>{t("landing.act.arrange.desc")}</p>
                <span className="go"><ArrowRight className="ic" /></span>
              </Link>
              <Link
                to="/workspace"
                search={{ aksi: "gambar" }}
                className="act rv"
                style={{ "--d": ".24s" } as CSSProperties}
                onPointerMove={pushSpotlight}
              >
                <div className="viz v-img" aria-hidden="true">
                  <div className="ph" dangerouslySetInnerHTML={{ __html: photoSvg() }} />
                  <div className="a4">
                    <div className="ph2" dangerouslySetInnerHTML={{ __html: photoSvg() }} />
                  </div>
                </div>
                <span className="act-ic"><ImageIcon className="ic" /></span>
                <h3>{t("landing.act.image.title")}</h3>
                <p>{t("landing.act.image.desc")}</p>
                <span className="go"><ArrowRight className="ic" /></span>
              </Link>
            </div>
          </div>
        </section>

        <section className="sec" aria-labelledby="limit-h">
          <div className="sec-in">
            <h2 className="h2 rv" id="limit-h">
              {t("landing.limits.title")}
            </h2>
            <div className="limits">
              <div className="lim rv">
                <div className="lim-h">
                  <span className="lim-ic"><Monitor className="ic" /></span>
                  <h3>{t("landing.limits.desktop")}</h3>
                </div>
                <div className="lim-n">
                  <div><CountUp to={desktop.maxFiles} /><span>{t("landing.limits.unit.file")}</span></div>
                  <div><CountUp to={desktop.maxPages} /><span>{t("landing.limits.unit.page")}</span></div>
                  <div><CountUp to={100} decimals={1} /><span>MB</span></div>
                </div>
                <p className="mono lim-raw">{rawLimits(desktop)}</p>
              </div>
              <div className="lim rv" style={{ "--d": ".1s" } as CSSProperties}>
                <div className="lim-h">
                  <span className="lim-ic"><Smartphone className="ic" /></span>
                  <h3>{t("landing.limits.mobile")}</h3>
                </div>
                <div className="lim-n">
                  <div><CountUp to={mobile.maxFiles} /><span>{t("landing.limits.unit.file")}</span></div>
                  <div><CountUp to={mobile.maxPages} /><span>{t("landing.limits.unit.page")}</span></div>
                  <div><CountUp to={25} decimals={1} /><span>MB</span></div>
                </div>
                <p className="mono lim-raw">{rawLimits(mobile)}</p>
              </div>
            </div>
            <p className="foot rv">
              <Info className="ic" />
              <span>{t("landing.limits.note")}</span>
            </p>
          </div>
        </section>

        <section className="sec" aria-labelledby="priv-h">
          <div className="sec-in">
            <div className="priv rv">
              <div className="priv-l">
                <h2 className="h2" id="priv-h">
                  {t("landing.priv.title")}
                </h2>
                <p className="lead">{t("landing.priv.lead")}</p>
                <div className="device" aria-hidden="true">
                  <div className="dv-core">
                    <Logo withWordmark={false} />
                  </div>
                  <div className="dv-ring r1" />
                  <div className="dv-ring r2" />
                  <span className="dv-f f1">PDF</span>
                  <span className="dv-f f2">PDF</span>
                  <span className="dv-f f3">PNG</span>
                  <div className="dv-cloud"><CloudOff className="ic" /></div>
                </div>
                <Link to="/privacy" className="btn">
                  {t("landing.priv.cta")}
                  <ArrowRight className="ic" />
                </Link>
              </div>
              <div className="points">
                {PRIV_POINTS.map((point, i) => (
                  <div
                    key={point.titleKey}
                    className="pt rv"
                    style={{ "--d": `${(i + 1) * 0.05}s` } as CSSProperties}
                  >
                    <span className="pt-ic">{point.icon}</span>
                    <div>
                      <p className="pt-title">{t(point.titleKey)}</p>
                      <p className="pt-body">{t(point.bodyKey)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="sec-in foot-in">
          <Link to="/" className="brand" aria-label="AzPDF">
            <Logo withWordmark={false} />
            <span>AzPDF</span>
          </Link>
          <p>{t("landing.footer.tagline")}</p>
          <div className="foot-r">
            <Link to="/privacy" className="navlink">
              {t("nav.privacy")}
            </Link>
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>
      </footer>
    </div>
  );
}
