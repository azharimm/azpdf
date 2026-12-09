import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import { applyTheme, readThemeMode } from "./core/theme";
import { initPwa } from "./core/pwa/offline";
import { LocaleProvider } from "./core/i18n";
import { ToastProvider } from "./ui/Toaster";

// Terapkan tema tersimpan sebelum render pertama untuk menghindari kedipan.
applyTheme(readThemeMode());

// Daftarkan service worker (PWA/offline) setelah render terpasang.
const router = getRouter();
initPwa();

const rootElement = document.getElementById("app")!;

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <LocaleProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </LocaleProvider>,
  );
}
