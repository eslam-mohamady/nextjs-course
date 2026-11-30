import { defineConfig } from "@playwright/test";

const base = process.env.BASE_URL;

export default defineConfig({
  testDir: "./tests",
  use: { baseURL: base ?? "http://localhost:3000", trace: "on-first-retry", channel: "chrome" },
  // على موقع منشور مفيش سيرفر محلي نشغّله
  webServer: base
    ? undefined
    : {
        command: "npm run build && npm run start",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120000,
      },
});
