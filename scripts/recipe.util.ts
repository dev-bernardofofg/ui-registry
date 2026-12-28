import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";

import type { IRegistry } from "../src/types/registry.interface.ts";
import { ITEM_PACKAGE_RANGES, ROUTER_ITEMS } from "./registry.constant.ts";
import {
  NEXT_SECTION,
  RAW_LINK_PATTERN,
  RECIPE_COMBINATIONS,
  RECIPE_EXTENSION,
  RECIPE_JOINER,
  RECIPES_DIRECTORY,
  ROOT_RECIPE_FILE,
} from "./recipe.constant.ts";
import type {
  IRecipe,
  IRecipeBuild,
  IRecipeModule,
  IRecipeProject,
  IRecipeSet,
  RecipeFramework,
} from "./recipe.interface.ts";
import { toRecipe, toRecipeRoot } from "./recipe.mapper.ts";

const readRecipeText = async (path: string) =>
  (await readFile(path, "utf8")).replaceAll("\r\n", "\n");

export async function readRecipes(): Promise<IRecipeSet> {
  const recipes: IRecipe[] = [];
  for (const fileName of (await readdir(RECIPES_DIRECTORY)).sort()) {
    if (!fileName.endsWith(RECIPE_EXTENSION)) continue;
    if (fileName === ROOT_RECIPE_FILE) continue;
    const path = `${RECIPES_DIRECTORY}/${fileName}`;
    recipes.push(toRecipe(path, await readRecipeText(path)));
  }
  const rootPath = `${RECIPES_DIRECTORY}/${ROOT_RECIPE_FILE}`;
  const root = toRecipeRoot(rootPath, await readRecipeText(rootPath));
  return { recipes, root };
}

// Cada nome é um projeto. "crud-list+login" põe as duas no mesmo, nesta ordem.
export function selectRecipes(recipes: IRecipe[], names: string[]) {
  let selected = names;
  if (names.length === 0) {
    selected = [...recipes.map(({ name }) => name), ...RECIPE_COMBINATIONS];
  }
  return selected.map((combination) =>
    combination.split(RECIPE_JOINER).map((name) => {
      const recipe = recipes.find((entry) => entry.name === name);
      if (!recipe) throw new Error(`A receita "${name}" não está em recipes/.`);
      return recipe;
    }),
  );
}

export function findLinkErrors(source: string, text: string, tag: string) {
  const errors: string[] = [];
  for (const [link, , linkTag, filePath = ""] of text.matchAll(
    RAW_LINK_PATTERN,
  )) {
    if (linkTag !== tag) errors.push(`${source}: "${link}" deve usar ${tag}.`);
    if (!existsSync(filePath)) {
      errors.push(
        `${source}: "${link}" aponta para um arquivo que não existe.`,
      );
    }
  }
  return errors;
}

function findProjectErrors(
  path: string,
  framework: string,
  { items: names, installCommands }: IRecipeProject,
  { items }: IRegistry,
) {
  const errors: string[] = [];
  for (const name of names) {
    if (!items.some((item) => item.name === name)) {
      errors.push(`${path}: o item "${name}" não existe.`);
    }
    if (framework === "next" && ROUTER_ITEMS.includes(name)) {
      errors.push(
        `${path}: a parte ${NEXT_SECTION} instala "${name}", que só roda no TanStack Router.`,
      );
    }
  }
  for (const command of installCommands) {
    const [, , ...specs] = command.split(" ");
    for (const spec of specs) {
      if (spec.replace(/(?<=.)@.*$/, "") in ITEM_PACKAGE_RANGES) continue;
      errors.push(
        `${path}: "${command}" instala "${spec}", que nenhum item usa.`,
      );
    }
  }
  return errors;
}

export function findRecipeErrors(
  { recipes, root }: IRecipeSet,
  registry: IRegistry,
) {
  const errors: string[] = [];
  for (const { path, projects, errors: ownErrors } of [root, ...recipes]) {
    errors.push(...ownErrors);
    for (const [framework, project] of Object.entries(projects)) {
      errors.push(...findProjectErrors(path, framework, project, registry));
    }
  }
  for (const { path, text } of recipes) {
    if (!existsSync(path.replace(RECIPE_EXTENSION, ".e2e.ts"))) {
      errors.push(`${path}: falta o roteiro de navegador, .e2e.ts, ao lado.`);
    }
    if (!text.includes(`/${root.path})`)) {
      errors.push(`${path}: falta o link para ${root.path}.`);
    }
  }
  return errors;
}

export const toBuildLabel = ({ name, framework }: IRecipeBuild) =>
  `${name} (${framework})`;

export const readScenarios = (
  { scenarios }: IRecipeModule,
  framework: RecipeFramework,
) =>
  scenarios.filter(
    ({ frameworks }) => !frameworks || frameworks.includes(framework),
  );

// Sem cenário, a receita passaria sem ninguém ter olhado para a tela.
export function findScenarioErrors(builds: IRecipeBuild[]) {
  const errors: string[] = [];
  for (const build of builds) {
    for (const { recipe, module } of build.steps) {
      if (readScenarios(module, build.framework).length > 0) continue;
      errors.push(
        `${toBuildLabel(build)}: a receita "${recipe.name}" não tem cenário para este projeto.`,
      );
    }
  }
  return errors;
}
