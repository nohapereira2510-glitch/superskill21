import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Static SPA. Output goes to dist/ (Netlify publish dir). See ADR 0001 and 0005.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  worker: {
    // The simulator worker (src/sim/worker.ts) is an ES module worker. See ADR 0003.
    format: "es",
  },
  build: {
    outDir: "dist",
    target: "es2022",
  },
});
