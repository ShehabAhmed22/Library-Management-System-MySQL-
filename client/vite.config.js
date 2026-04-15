import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ["react-leaflet", "leaflet"],
  },
  build: {
    rollupOptions: {
      external: [], // مهم: فاضية تماماً
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "map-vendor": ["leaflet", "react-leaflet"],
        },
      },
    },
  },
});
