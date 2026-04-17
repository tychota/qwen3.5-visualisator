import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// On GitHub Pages the site lives at /<repo>/, so assets must be served
// from that prefix. CI sets BASE_PATH; locally we keep relative paths
// so `vite preview` and direct file:// opens both work.
const base =
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.BASE_PATH ?? "./";

export default defineConfig({
  base,
  plugins: [react()],
  server: { port: 5173, host: true },
});
