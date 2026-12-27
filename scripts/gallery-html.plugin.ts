import type { Plugin } from "vite";

import { GALLERY_URL, INDEX_PATH } from "../src/constants/registry.constant.ts";
import { readRegistrySources } from "./check-registry.util.ts";
import { toHtmlPages, toPageHtml } from "./gallery-html.mapper.ts";
import { INDEX_FILE, NOT_FOUND_FILE } from "./registry.constant.ts";

async function readHtmlPages() {
  const { registry } = await readRegistrySources();
  return toHtmlPages(registry);
}

// Plugin, e não passo do npm: a validação de release roda `vite build` direto.
export function galleryHtmlPlugin(): Plugin {
  return {
    name: "gallery-html",
    enforce: "post",
    transformIndexHtml: {
      order: "post",
      async handler(template, { server, originalUrl = INDEX_PATH }) {
        // No build, o generateBundle precisa do modelo ainda com os marcadores.
        if (!server) return template;

        const { pathname } = new URL(originalUrl, GALLERY_URL);
        let fileName = INDEX_FILE;
        if (pathname !== INDEX_PATH) fileName = `${pathname.slice(1)}.html`;

        const pages = await readHtmlPages();
        const page =
          pages.find((entry) => entry.fileName === fileName) ||
          pages.find((entry) => entry.fileName === NOT_FOUND_FILE);
        if (!page) return template;
        return toPageHtml(template, page);
      },
    },
    async generateBundle(_options, bundle) {
      const index = bundle[INDEX_FILE];
      if (index?.type !== "asset") {
        throw new Error(`O build não gerou ${INDEX_FILE}.`);
      }
      const template = String(index.source);
      for (const page of await readHtmlPages()) {
        const source = toPageHtml(template, page);
        if (page.fileName === INDEX_FILE) index.source = source;
        else {
          this.emitFile({ type: "asset", fileName: page.fileName, source });
        }
      }
    },
  };
}
