import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { galleryHtmlPlugin } from "./scripts/gallery-html.plugin.ts";

export default defineConfig({
  plugins: [
    react(),
    // Item que congela com o React Compiler passa no tsc e no lint: só aparece com ele ligado.
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    galleryHtmlPlugin(),
  ],
  resolve: { tsconfigPaths: true },
  test: { include: ["registry/**/*.test.ts", "scripts/**/*.test.ts"] },
});
