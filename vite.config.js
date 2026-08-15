import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icon-192.png", "icon-512.png", "apple-touch-icon.png"],
      manifest: {
        name: "Calculadora de Pensión IMSS — Ley 73 y Ley 97",
        short_name: "Pensión IMSS",
        description: "Calculadora orientativa de la pensión del IMSS conforme a la Ley del Seguro Social de 1973 y de 1997.",
        lang: "es-MX", theme_color: "#1B3A5B", background_color: "#EAF0F4",
        display: "standalone", start_url: "./", scope: "./",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: { globPatterns: ["**/*.{js,css,html,png,svg,ico,woff2}"], cleanupOutdatedCaches: true, navigateFallbackDenylist: [/^\/api\//, /^\/\.netlify\//] }
    })
  ]
});
