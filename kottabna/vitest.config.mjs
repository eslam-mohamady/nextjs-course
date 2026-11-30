import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  oxc: { include: /\.(js|jsx)$/, exclude: /node_modules/, lang: "jsx" },
  test: { environment: "jsdom", include: ["src/**/*.test.{js,jsx}"] },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
