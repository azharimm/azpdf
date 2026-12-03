import { Outlet, createRootRoute } from "@tanstack/react-router";
import { PwaUpdateBanner } from "../ui/PwaUpdateBanner";
import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:border focus:border-line focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Lewati ke konten utama
      </a>
      <Outlet />
      <PwaUpdateBanner />
    </>
  );
}
