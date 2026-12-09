import { Outlet, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useLocale } from "../core/i18n";
import { PwaUpdateBanner } from "../ui/PwaUpdateBanner";
import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const { t } = useLocale();

  // `?rm=1` menambahkan `.rm` ke `<html>` di semua rute, seperti paket desain.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("rm") === "1") {
      document.documentElement.classList.add("rm");
    }
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:border focus:border-line focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        {t("skip.link")}
      </a>
      <Outlet />
      <PwaUpdateBanner />
    </>
  );
}
