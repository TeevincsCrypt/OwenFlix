import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" lets the built site run from any folder or sub-path (GitHub Pages, Netlify, a USB stick...)
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    // One ~185 KB (gzipped) bundle for the whole experience is fine. Confetti loads on demand.
    chunkSizeWarningLimit: 700,
  },
});
