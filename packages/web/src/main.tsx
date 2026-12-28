import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Safe } from "@kuracode/ui";
import "@kuracode/ui/styles.css";
import "./styles/tokens.css";
import "./styles/pages.css";
import { App } from "./App";

// After a deployment the pieces an open tab still wants may be gone. A reload gets the new ones, once.
addEventListener("vite:preloadError", (event) => {
  if (sessionStorage.getItem("kuracode.reloaded") === location.pathname) return;
  sessionStorage.setItem("kuracode.reloaded", location.pathname);
  event.preventDefault();
  location.reload();
});

// It helped when the page has been up for a while. The same tab may see the next deployment too.
setTimeout(() => sessionStorage.removeItem("kuracode.reloaded"), 10_000);

createRoot(document.getElementById("root")!).render(<StrictMode><Safe><App /></Safe></StrictMode>);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  addEventListener("load", () => void navigator.serviceWorker.register("/app/sw.js", { scope: "/" }).catch((err) => console.warn("KuraCode can't open offline in this browser", err)));
}
