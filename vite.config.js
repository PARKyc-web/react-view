import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;

          if (
            id.includes("node_modules/prosemirror") ||
            id.includes("node_modules/yjs") ||
            id.includes("node_modules/y-prosemirror") ||
            id.includes("node_modules/@tiptap")
          ) {
            return "editor-engine";
          }

          if (id.includes("node_modules/@mantine")) {
            return "mantine";
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
