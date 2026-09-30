import { defineConfig } from "@playwright/test";

// E2E com a extensão real (`pnpm eval:extension`). Requer ambiente gráfico
// (WSLg ou xvfb-run). Veja tests/e2e/README.md.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  reporter: "list",
  use: { headless: false },
});
