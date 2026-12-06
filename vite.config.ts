import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

const packageInfo = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageInfo.version),
  },
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "prompt",
      injectRegister: null,

      includeAssets: [
        "studyos.svg",
        "apple-touch-icon.png",
      ],

      manifest: {
        id: "./",
        name: "StudyOS - Student Workspace",
        short_name: "StudyOS",

        description:
          "Your studies. One workspace. A free student productivity application.",

        theme_color: "#09090b",
        background_color: "#09090b",

        display: "standalone",
        orientation: "any",

        start_url: "./",
        scope: "./",

        categories: [
          "education",
          "productivity",
          "utilities",
        ],

        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,woff,woff2}",
        ],

        cleanupOutdatedCaches: true,
        navigateFallback: "index.html",
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],
});