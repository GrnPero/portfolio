import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** Vitest config: pure modules run in Node; `@/` resolves to the repo root like in tsconfig. */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", "out/**"],
  },
});
