import { REGISTRY_SOURCE } from "../src/constants/registry.constant.ts";
import type { IHtmlPage } from "./registry.interface.ts";

export const DEMOS_DIRECTORY = "src/demos";
export const DESCRIPTION_PREFIX = "Usar quando ";
export const TAG_PATTERN = /^v\d+\.\d+\.\d+$/;
export const VERSION_HEADER_PATTERN = /^\/\/ ui-registry: (\S+) v(\S+)$/gm;
// Pega a referência a um item, com ou sem tag, e a referência ao repo com tag.
export const SOURCE_REFERENCE_PATTERN = new RegExp(
  `${REGISTRY_SOURCE}(?:/(?:[a-z0-9-]+|<item>)(?:#([^\\s\`"]*))?|#([^\\s\`"]*))`,
  "g",
);
// No texto que explica o formato, a tag aparece como marcador.
export const TAG_PLACEHOLDER = "<tag>";
export const SHADCN_CLI_PATTERN = /shadcn@[\w.-]+|npx (?:--?\S+ )*shadcn(?!@)/g;

// Só o que um projeto shadcn já tem antes de instalar um item.
export const EMPTY_PROJECT_DEPENDENCIES = [
  "class-variance-authority",
  "cn",
  "lucide-react",
  "react",
  "react-dom",
  "tailwindcss",
  "tw-animate-css",
  "typescript",
  "@types/react",
  "@types/react-dom",
];
export const TARGET_DIRECTORIES: Record<string, string> = {
  "@components/": "src/components/",
  "@lib/": "src/lib/",
};
// A mais antiga aceita e a do projeto novo: tipo de lib recente quebra só na antiga.
export const TYPECHECK_LIBS = ["ES2020", "ES2023"];
export const EMPTY_PROJECT_DIRECTORY = "empty-project";
export const LOCAL_REGISTRY_DIRECTORY = "r";
// Relativo à pasta de cada projeto: no Windows, a CLI lê "C:\..." como URL e falha.
export const LOCAL_REGISTRY_PATH = `../${LOCAL_REGISTRY_DIRECTORY}`;
export const NO_ANSWERS = "n\n".repeat(100);
export const COMMAND_OUTPUT_TAIL = 2500;

export const INDEX_FILE = "index.html";
export const NOT_FOUND_FILE = "404.html";
export const HEAD_MARKER = "<!--gallery:head-->";
export const BODY_MARKER = "<!--gallery:body-->";
export const GALLERY_DESCRIPTION =
  "Galeria do ui-registry: veja cada item, copie o comando ou a instrução para o agente.";
export const NOT_FOUND_PAGE: IHtmlPage = {
  fileName: NOT_FOUND_FILE,
  title: "Página não encontrada | ui-registry",
  description: "Este endereço não existe na galeria do ui-registry.",
  content:
    '<h1>Página não encontrada</h1><p><a href="/">Todos os itens</a></p>',
};
