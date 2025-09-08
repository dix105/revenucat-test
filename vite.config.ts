import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "./src",
  plugins: [react()],
  build: {
    outDir: "../dist",
    minify: false,
    emptyOutDir: true,
  },
  server: {
    host: true, // Allow external connections for mobile testing
    port: 3000,
  },
});
