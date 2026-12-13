import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:4000" } },
});