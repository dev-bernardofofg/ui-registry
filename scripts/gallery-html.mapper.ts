import {
  CATEGORY_LABELS,
  ITEM_PATH_PREFIX,
  PAGE_DATA_ID,
  REGISTRY_SOURCE,
} from "../src/constants/registry.constant.ts";
import { REPOSITORY_URL } from "../src/features/gallery/gallery.constant.ts";
import {
  THEME_PRESETS,
  THEME_STORAGE_KEYS,
} from "../src/features/gallery/gallery-theme.constant.ts";
import { toPageThemeCss } from "../src/features/gallery/gallery-theme.mapper.ts";
import { applyStoredTheme } from "../src/features/gallery/utils/gallery-theme.util.ts";
import type { IGalleryCategory } from "../src/features/gallery/types/gallery.interface.ts";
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
import { toItemChain } from "./registry-chain.util.ts";

function toGalleryCategories({ items }: IRegistry): IGalleryCategory[] {
  return Object.entries(CATEGORY_LABELS)
    .map(([id, label]) => ({
      id,
      label,
      items: items
        .filter(({ categories }) => categories.includes(id))
        .map(({ name, description }) => ({ name, description })),
    }))
    .filter((category) => category.items.length > 0);
}

// "<" escrito assim não fecha a tag <script>, venha o que vier na documentação do item.
const toPageDataScript = (data: IHtmlPage["data"]) =>
  `<script type="application/json" id="${PAGE_DATA_ID}">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`;

const toAgentRequest = ({ items }: IRegistry) =>
  `Use o registry ${REGISTRY_SOURCE}#v${items[0]?.meta.version}. Leia o README da tag antes de instalar.`;

function toIndexPage(registry: IRegistry): IHtmlPage {
  const links = registry.items.map(
    ({ name, description }) =>
      `<li><a href="${ITEM_PATH_PREFIX}${name}">${name}</a>: ${escapeHtml(description)}</li>`,
  );
  const agentRequest = toAgentRequest(registry);
  return {
    fileName: INDEX_FILE,
    title: "ui-registry: galeria",
    description: GALLERY_DESCRIPTION,
    content: `<h1>ui-registry</h1><p>${GALLERY_DESCRIPTION}</p><p>${agentRequest}</p><ul>${links.join("")}</ul>`,
    data: {
      agentRequest,
      categories: toGalleryCategories(registry),
      items: [],
    },
  };
}

const toItemPages = ({ items }: IRegistry): IHtmlPage[] =>
  items.map((item) => ({
    fileName: `${ITEM_PATH_PREFIX.slice(1)}${item.name}.html`,
    title: `${item.name} | ui-registry`,
    description: item.description,
    content: `<h1>${item.name}</h1><p>${escapeHtml(item.description)}</p><p>O preview e a instrução para o agente precisam de JavaScript. O código está no <a href="${REPOSITORY_URL}">GitHub</a>.</p><p><a href="/">Todos os itens</a></p>`,
    data: {
      agentRequest: "",
      categories: [],
      items: toItemChain(item, items),
    },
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
    .replace(BODY_MARKER, () =>
      [
        `<noscript>${page.content}</noscript>`,
        toPageDataScript(page.data),
      ].join("\n    "),
    );
}
