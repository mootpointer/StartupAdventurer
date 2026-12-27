import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react({ jsxRuntime: "classic" })],
  resolve: { alias: { "@": `${root}src`, "~": root.replace(/\/$/, "") } },
  // Files must stay separate: SVGs inlined as data URIs break the saved character cards.
  build: { assetsInlineLimit: 0 },
  server: { port: 3000, proxy: { "/api": process.env.API_URL || "http://localhost:8000" } },
});
