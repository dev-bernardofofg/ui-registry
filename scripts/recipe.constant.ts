import { REGISTRY_SOURCE } from "../src/constants/registry.constant.ts";
import { RAW_FILES_URL } from "./install-check.constant.ts";
import { ROUTER_PACKAGE } from "./registry.constant.ts";

export const RECIPES_DIRECTORY = "recipes";
export const RECIPE_EXTENSION = ".md";
// O que toda tela supõe na raiz do projeto. Não é uma tela: fica fora da tabela do README.
export const ROOT_RECIPE_FILE = "project-root.md";
// Receitas no mesmo projeto, uma depois da outra: cada uma supõe o que a anterior deixou.
export const RECIPE_JOINER = "+";
export const RECIPE_COMBINATIONS = ["crud-list+login", "login+crud-list"];
export const RECIPE_BASE_PATH = "/painel";
// A receita do login a lê: fora do roteador, ninguém acrescenta o basePath.
export const BASE_PATH_VARIABLE = "NEXT_PUBLIC_BASE_PATH";
// A rota de layout do login. Com ela, as outras telas passam a morar na pasta de mesmo nome.
export const GUARD_ROUTE_FILE = "src/routes/_app.tsx";
export const ROUTE_FILE_PATTERN = /^src\/routes\/(?!__root|_app)/;
export const ROUTE_ID_PATTERN = /createFileRoute\("\//;

// Partes de uma receita que mudam com o roteador. O que vem antes delas serve aos dois.
export const VITE_SECTION = "TanStack Router";
export const NEXT_SECTION = "Next.js";
export const SECTION_PATTERN = /^## (.+)$/m;
export const TITLE_PATTERN = /^# (.+)$/m;
export const USE_WHEN_PATTERN = /^\*\*Usar quando:\*\* (.+)$/m;
export const STOP_PATTERN = /^\*\*Pare antes de instalar se\*\*/m;
// Bloco com o caminho na primeira linha: é o que a prova grava no projeto.
export const CODE_BLOCK_PATTERN = /```tsx?\n\/\/ (src\/\S+)\n+([\s\S]*?)\n```/g;
export const SHELL_BLOCK_PATTERN = /```bash\n([\s\S]*?)\n```/g;
export const RECIPE_ITEM_PATTERN = new RegExp(
  `${REGISTRY_SOURCE}/([a-z0-9-]+)#`,
  "g",
);
export const NPM_INSTALL_PREFIX = "npm install ";
export const REQUIRED_SECTIONS = [
  "Instalar",
  "Código",
  VITE_SECTION,
  "Armadilhas",
  "Conferir",
];
export const ROOT_REQUIRED_SECTIONS = [
  "Instalar",
  "Código",
  VITE_SECTION,
  NEXT_SECTION,
];

export const README_SCREENS_PATTERN =
  /(<!-- telas:inicio [^\n]*-->)[\s\S]*?(<!-- telas:fim -->)/;
// Endereço de arquivo desta fonte na tag: abre sem login, em texto puro.
export const RAW_SOURCE_URL = `${RAW_FILES_URL}${REGISTRY_SOURCE}/`;
export const RAW_LINK_PATTERN = new RegExp(
  `(${RAW_SOURCE_URL.replaceAll(".", "\\.")})(v\\d+\\.\\d+\\.\\d+)/([^\\s)\`"]+)`,
  "g",
);

// Além do que o repo já usa: o que um projeto com rotas em arquivo, ou em Next, tem.
export const RECIPE_PROJECT_PACKAGES: Record<string, string> = {
  "@tanstack/router-plugin": "^1.170.0",
  next: "^16.5.0",
  "@tailwindcss/postcss": "^4",
};
export const ROUTER_PACKAGES = { vite: ROUTER_PACKAGE, next: "next" };
export const COMPILER_VARIABLE = "UI_REGISTRY_COMPILER";
export const COMPILER_ON = "1";
// Pasta que fica entre uma execução e outra, para quem está escrevendo a receita: só o primeiro npm
// install demora. Sem ela, a prova usa uma pasta temporária e a apaga.
export const RECIPES_ROOT_VARIABLE = "UI_REGISTRY_RECIPES_ROOT";
export const MAX_RECIPE_BUILDS = 2;

export const RECIPE_INDEX_HTML = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>Receita</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
export const RECIPE_VITE_CONFIG = `import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const plugins = [
  tanstackRouter({ target: "react", autoCodeSplitting: true }),
  react(),
  tailwindcss(),
];
if (process.env.${COMPILER_VARIABLE} === "${COMPILER_ON}") {
  plugins.push(babel({ presets: [reactCompilerPreset()] }));
}

export default defineConfig({ plugins, resolve: { tsconfigPaths: true } });
`;
