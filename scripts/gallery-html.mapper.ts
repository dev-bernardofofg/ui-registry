import { ITEM_PATH_PREFIX } from "../src/constants/registry.constant.ts";
import { REPOSITORY_URL } from "../src/features/gallery/gallery.constant.ts";
import {
  THEME_PRESETS,
  THEME_STORAGE_KEYS,
} from "../src/features/gallery/gallery-theme.constant.ts";
import { toPageThemeCss } from "../src/features/gallery/gallery-theme.mapper.ts";
import { applyStoredTheme } from "../src/features/gallery/utils/gallery-theme.util.ts";
import type { IRegistry } from "../src/types/registry.interface.ts";
import { escapeHtml } from "./gallery-html.util.ts";
import {
  BODY_MARKER,
  GALLERY_DESCRIPTION,
  HEAD_MARKER,
  INDEX_FILE,
  NOT_FOUND_PAGE,
} from "./registry.constant.ts";
import type { IHtmlPage } from "./registry.interface.ts";

function toIndexPage({ items }: IRegistry): IHtmlPage {
  const links = items.map(
    ({ name, description }) =>
      `<li><a href="${ITEM_PATH_PREFIX}${name}">${name}</a>: ${escapeHtml(description)}</li>`,
  );
  return {
    fileName: INDEX_FILE,
    title: "ui-registry: galeria",
    description: GALLERY_DESCRIPTION,
    content: `<h1>ui-registry</h1><p>${GALLERY_DESCRIPTION}</p><ul>${links.join("")}</ul>`,
  };
}

const toItemPages = ({ items }: IRegistry): IHtmlPage[] =>
  items.map(({ name, description }) => ({
    fileName: `${ITEM_PATH_PREFIX.slice(1)}${name}.html`,
    title: `${name} | ui-registry`,
    description,
    content: `<h1>${name}</h1><p>${escapeHtml(description)}</p><p>O preview e a instrução para o agente precisam de JavaScript. O código está no <a href="${REPOSITORY_URL}">GitHub</a>.</p><p><a href="/">Todos os itens</a></p>`,
  }));

export const toHtmlPages = (registry: IRegistry) => [
  toIndexPage(registry),
  ...toItemPages(registry),
  NOT_FOUND_PAGE,
];

export function toPageHtml(template: string, page: IHtmlPage) {
  const head = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    `<style>${toPageThemeCss(THEME_PRESETS)}</style>`,
    // No <head> e fora de módulo: roda antes da primeira pintura.
    `<script>(${applyStoredTheme})(${JSON.stringify(THEME_STORAGE_KEYS)})</script>`,
  ];
  // Função no replace: em texto, "$&" da descrição viraria comando.
  return template
    .replace(HEAD_MARKER, () => head.join("\n    "))
    .replace(BODY_MARKER, () => `<noscript>${page.content}</noscript>`);
}
