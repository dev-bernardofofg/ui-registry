import { REGISTRY_SOURCE } from "../src/constants/registry.constant.ts";
import type { IHtmlPage } from "./registry.interface.ts";

export const REGISTRY_DIRECTORY = "registry";
export const REGISTRY_FILE = "registry.json";
export const PATHS_FILE = "tsconfig.paths.json";
export const README_FILE = "README.md";
export const PACKAGE_FILE = "package.json";
export const ITEM_FILE = "item.json";
export const BUILD_COMMAND = "npm run registry:build";
export const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

export const OWN_DEPENDENCY_PREFIX = "./";
export const MAX_CHAIN_LEVELS = 3;
export const ITEM_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
export const DESCRIPTION_LENGTH = { min: 40, max: 160 };
export const USE_WHEN_MAX_LENGTH = 120;
// O gerador põe a faixa: no item.json vai só o nome do pacote. Pacote fora daqui não entra em item.
export const ITEM_PACKAGE_RANGES: Record<string, string> = {
  "@hookform/resolvers": "",
  "@tanstack/react-query": "^5.100.0",
  "@tanstack/react-router": "^1.170.0",
  "@tanstack/react-table": "^9.3.1",
  "react-error-boundary": "^6.0.0",
  "react-hook-form": "^7.55.0",
  uqr: "^0.1.3",
  zod: "^4",
  zustand: "^5.0.0",
};
export const ROUTER_PACKAGE = "@tanstack/react-router";
// Valor de meta.framework: o item não roda em Next.
export const ROUTER_FRAMEWORK = "tanstack-router";
// Só estes podem declará-lo. Em outro item, a declaração esconderia um import de roteador posto por engano.
export const ROUTER_ITEMS = [
  "form-unsaved-guard",
  "router-guard",
  "router-search",
];
// Todo projeto shadcn já tem.
export const BASE_PACKAGES = [
  "react",
  "react-dom",
  "lucide-react",
  "class-variance-authority",
];
// Pacote que chega com um componente oficial, na versão que o shadcn escolheu: não declarar de novo.
export const OFFICIAL_PACKAGE_ITEMS: Record<string, string> = {
  cmdk: "command",
  "input-otp": "input-otp",
  "react-day-picker": "calendar",
  sonner: "sonner",
  vaul: "drawer",
};
// Qualquer componente oficial traz.
export const OFFICIAL_BASE_PACKAGES = ["cn", "radix-ui"];

export const README_TABLE_PATTERN =
  /(<!-- itens:inicio [^\n]*-->)[\s\S]*?(<!-- itens:fim -->)/;
export const TAG_PATTERN = /^v\d+\.\d+\.\d+$/;
export const VERSION_HEADER_PATTERN = /^\/\/ ui-registry: .*$/m;
export const CLIENT_DIRECTIVE_PATTERN = /^"use client";\n/;
// Última linha de um import, de uma ou de várias linhas.
export const IMPORT_END_PATTERN =
  /^(?:import (?:.* from )?|\} from )"[^"]+";\n/gm;
// Linha em branco entre duas declarações do topo do arquivo.
export const TOP_LEVEL_GAP_PATTERN = /\n\n(?=[^\s})\]])/;
// Pega a referência a um item, com ou sem tag, e a referência ao repo com tag.
// O ponto no fim da frase não é da tag.
export const SOURCE_REFERENCE_PATTERN = new RegExp(
  // Depois da barra, a tag de um endereço de arquivo não é nome de item.
  `${REGISTRY_SOURCE}(?:/(?!v\\d)(?:[a-z0-9-]+|<item>)(?:#([^\\s\`"]*[^\\s\`".]))?|#([^\\s\`"]*[^\\s\`".]))`,
  "g",
);
export const SOURCE_TAG_PATTERN = new RegExp(
  `(${REGISTRY_SOURCE}(?:/(?:[a-z0-9-]+|<item>))?)#v\\d+\\.\\d+\\.\\d+`,
  "g",
);
// No texto que explica o formato, a tag aparece como marcador.
export const TAG_PLACEHOLDER = "<tag>";
export const SHADCN_CLI_PATTERN = /shadcn@[\w.-]+|npx (?:--?\S+ )*shadcn(?!@)/g;

export const TARGET_DIRECTORIES: Record<string, string> = {
  "@components/": "src/components/",
  "@lib/": "src/lib/",
  "@hooks/": "src/hooks/",
};
export const TARGET_FILE_TYPES: Record<string, string> = {
  "@components/": "registry:component",
  "@lib/": "registry:lib",
  "@hooks/": "registry:hook",
};
export const NO_ANSWER = "n\n".repeat(512);
// O comando mais longo, o npm install das receitas, leva menos de 2 minutos.
export const COMMAND_LIMIT_MS = 600_000;
// Todos os itens no Chrome: perto de 9 minutos, e mais com a máquina ocupada.
export const E2E_LIMIT_MS = 1_800_000;
export const MS_PER_SECOND = 1000;
export const OUTPUT_EDGE_LENGTH = 1500;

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
  data: { agentRequest: "", categories: [], items: [] },
};
