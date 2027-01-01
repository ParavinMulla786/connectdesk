
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    global: "globalThis",
  },

  build: {
    outDir: "dist-widget",
    emptyOutDir: true,
    minify: true,
    sourcemap: true,

    lib: {
      entry: "src/widget-entry.jsx",
      name: "ConnectDeskWidget",
      formats: ["iife"],
      fileName: () => "connectdesk-widget.js",
    },

    cssCodeSplit: false,
  },
});
