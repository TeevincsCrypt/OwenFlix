import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Pages use clean URLs (/clips, /vip...), so the site is served from the domain root.
// The host must send every page URL to index.html: vercel.json and public/_redirects (Netlify) do that.
export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss()],
  build: {
    // One ~185 KB (gzipped) bundle for the whole experience is fine. Confetti loads on demand.
    chunkSizeWarningLimit: 700,
  },
});
