import type { CSSProperties, ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Database,
  HardDrive,
  Info,
  ShieldCheck,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import { useLocale, type MessageKey } from "../core/i18n";
import { LanguageSwitch } from "../ui/LanguageSwitch";
import { Logo } from "../ui/Logo";
import { StatusBadge } from "../ui/StatusBadge";
import { StickyNav } from "../ui/StickyNav";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useRevealOnScroll } from "../ui/useRevealOnScroll";

export const Route = createFileRoute("/privacy")({ component: Privacy });

interface TimelinePoint {
  icon: ReactNode;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  warn?: boolean;
  withStates?: boolean;
}

const TIMELINE_POINTS: TimelinePoint[] = [
  {
    icon: <HardDrive className="ic" aria-hidden="true" />,
    titleKey: "landing.priv.p1.title",
    bodyKey: "landing.priv.p1.body",
  },
  {
    icon: <Database className="ic" aria-hidden="true" />,
    titleKey: "landing.priv.p2.title",
    bodyKey: "landing.priv.p2.body",
  },
  {
    icon: <Info className="ic" aria-hidden="true" />,
    titleKey: "landing.priv.p3.title",
    bodyKey: "landing.priv.p3.body",
  },
  {
    icon: <TriangleAlert className="ic" aria-hidden="true" />,
    titleKey: "landing.priv.p4.title",
    bodyKey: "landing.priv.p4.body",
    warn: true,
  },
  {
    icon: <WifiOff className="ic" aria-hidden="true" />,
    titleKey: "landing.priv.p5.title",
    bodyKey: "landing.priv.p5.body",
    withStates: true,
  },
];

function Privacy() {
  const { t } = useLocale();
  useRevealOnScroll();

  return (
    <div className="pv-page">
      <StickyNav narrow>
        <Link to="/" className="brand" aria-label={t("ws.brand.aria")}>
          <Logo withWordmark={false} />
          <span>AzPDF</span>
        </Link>
        <nav className="nav-links" aria-label={t("landing.nav.aria")}>
          <Link to="/" className="btn sm">
            <ArrowLeft size={16} aria-hidden="true" />
            {t("nav.home")}
          </Link>
          <LanguageSwitch />
          <ThemeToggle />
        </nav>
      </StickyNav>

      <main id="main" className="pv">
        <div className="pv-hero">
          <div className="pv-badge" aria-hidden="true">
            <span className="pv-ring" />
            <span className="pv-ring pv-r2" />
            <ShieldCheck className="ic" aria-hidden="true" />
          </div>
          <h1 className="rv">{t("landing.priv.title")}</h1>
          <p className="rv" style={{ "--d": ".1s" } as CSSProperties}>
            {t("landing.priv.lead")}
          </p>
        </div>

        <ul className="pv-tl">
          {TIMELINE_POINTS.map((point, index) => (
            <li
              key={point.titleKey}
              className={`tli rv ${point.warn ? "warn" : ""}`}
              style={{ "--d": `${index * 0.05}s` } as CSSProperties}
            >
              <span className="tli-ic">{point.icon}</span>
              <div className="tli-c">
                <h2 className="tli-t">{t(point.titleKey)}</h2>
                <p className="tli-d">{t(point.bodyKey)}</p>
                {point.withStates ? (
                  <div className="states">
                    <StatusBadge tone="ok" icon={<span className="dot" />}>
                      {t("offline.ready")}
                    </StatusBadge>
                    <StatusBadge tone="warn" icon={<span className="mono">◌</span>}>
                      {t("offline.notReady")}
                    </StatusBadge>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
