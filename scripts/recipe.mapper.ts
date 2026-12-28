import { SOURCE_TAG_PATTERN } from "./registry.constant.ts";
import {
  CODE_BLOCK_PATTERN,
  NEXT_SECTION,
  NPM_INSTALL_PREFIX,
  RAW_LINK_PATTERN,
  RAW_SOURCE_URL,
  README_SCREENS_PATTERN,
  RECIPE_ITEM_PATTERN,
  REQUIRED_SECTIONS,
  ROOT_REQUIRED_SECTIONS,
  SECTION_PATTERN,
  SHELL_BLOCK_PATTERN,
  STOP_PATTERN,
  TITLE_PATTERN,
  USE_WHEN_PATTERN,
  VITE_SECTION,
} from "./recipe.constant.ts";
import type {
  IRecipe,
  IRecipeProject,
  IRecipeRoot,
} from "./recipe.interface.ts";

function toSections(text: string) {
  const [, ...parts] = text.split(new RegExp(SECTION_PATTERN, "gm"));
  const sections = new Map<string, string>();
  for (let index = 0; index < parts.length; index += 2) {
    sections.set(parts[index] || "", parts[index + 1] || "");
  }
  return sections;
}

const readShell = (text: string) =>
  [...text.matchAll(SHELL_BLOCK_PATTERN)]
    .map(([, commands = ""]) => commands)
    .join("\n");

function toProject(shell: string, code: string): IRecipeProject {
  const files = new Map<string, string>();
  for (const [, path = "", content = ""] of code.matchAll(CODE_BLOCK_PATTERN)) {
    files.set(path, `${content}\n`);
  }
  return {
    items: [...shell.matchAll(RECIPE_ITEM_PATTERN)].map(
      ([, item = ""]) => item,
    ),
    installCommands: shell
      .split("\n")
      .filter((line) => line.startsWith(NPM_INSTALL_PREFIX)),
    files,
  };
}

function findMissingSections(
  path: string,
  sections: Map<string, string>,
  required: string[],
) {
  return required
    .filter((section) => !sections.has(section))
    .map((section) => `${path}: falta a seção "## ${section}".`);
}

// O que vem em "Instalar" e "Código" serve aos dois roteadores, e a seção de cada um só soma.
function toProjects(sections: Map<string, string>) {
  const read = (section: string) => sections.get(section) || "";
  const shell = readShell(read("Instalar"));
  const code = read("Código");
  const toFrameworkProject = (section: string) =>
    toProject(
      `${shell}\n${readShell(read(section))}`,
      `${code}\n${read(section)}`,
    );
  return {
    vite: toFrameworkProject(VITE_SECTION),
    next: toFrameworkProject(NEXT_SECTION),
  };
}

export function toRecipeRoot(path: string, text: string): IRecipeRoot {
  const sections = toSections(text);
  return {
    path,
    text,
    projects: toProjects(sections),
    errors: findMissingSections(path, sections, ROOT_REQUIRED_SECTIONS),
  };
}

export function toRecipe(path: string, text: string): IRecipe {
  const name = path.replace(/^.*\//, "").replace(/\.md$/, "");
  const [, title = ""] = TITLE_PATTERN.exec(text) || [];
  const [, useWhen = ""] = USE_WHEN_PATTERN.exec(text) || [];
  const sections = toSections(text);
  const errors = findMissingSections(path, sections, REQUIRED_SECTIONS);
  if (!title) errors.push(`${path}: falta o título.`);
  if (!useWhen) errors.push(`${path}: falta a linha "**Usar quando:**".`);
  if (!STOP_PATTERN.test(text)) {
    errors.push(`${path}: falta a linha "**Pare antes de instalar se**".`);
  }

  const { vite, next } = toProjects(sections);
  const projects: IRecipe["projects"] = { vite };
  if (sections.has(NEXT_SECTION)) projects.next = next;
  return { name, path, title, useWhen, text, projects, errors };
}

// Os dois endereços que levam a versão: o do item e o do arquivo.
export const toVersionedText = (text: string, version: string) =>
  text
    .replace(SOURCE_TAG_PATTERN, (_match, source) => `${source}#v${version}`)
    .replace(
      RAW_LINK_PATTERN,
      (_match, source, _tag, filePath) => `${source}v${version}/${filePath}`,
    );

function toScreensTable(recipes: IRecipe[], version: string) {
  const rows = recipes.map(({ title, useWhen, path, projects }) => {
    const items = projects.vite?.items.map((item) => `\`${item}\``).join(", ");
    return `| [${title}](${RAW_SOURCE_URL}v${version}/${path}) | ${useWhen} | ${items} |`;
  });
  return ["| Receita | Usar quando | Itens |", "|---|---|---|", ...rows].join(
    "\n",
  );
}

export const toReadmeScreens = (
  readme: string,
  recipes: IRecipe[],
  version: string,
) =>
  readme.replace(
    README_SCREENS_PATTERN,
    (_match, start, end) =>
      `${start}\n\n${toScreensTable(recipes, version)}\n\n${end}`,
  );
