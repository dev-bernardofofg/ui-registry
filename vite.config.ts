import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { galleryHtmlPlugin } from "./scripts/gallery-html.plugin.ts";

export default defineConfig({
  plugins: [react(), tailwindcss(), galleryHtmlPlugin()],
  resolve: { tsconfigPaths: true },
  test: { include: ["registry/**/*.test.ts"] },
});
