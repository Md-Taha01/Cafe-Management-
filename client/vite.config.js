import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "generateSW",
      registerType: "autoUpdate",
      manifest: {
        name: "Owl's Cafe",
        short_name: "Owl's Cafe",
        description: "Owl's Cafe customer ordering and event booking portal",
        display: "standalone",
        icons: [
          {
            src: "/owl-icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/owl-icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
    
  ],

  server: {
    proxy: {
      "/api": {
        target: "https://cafe-management-of7x.onrender.com",
        changeOrigin: true,
      },
      "/socket.io": {
        target: "https://cafe-management-of7x.onrender.com",
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
