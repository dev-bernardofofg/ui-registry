import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright-core";
import { preview } from "vite";

import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { DESKTOP_WIDTH, LOCAL_HOST } from "./e2e.constant.ts";
import type { IE2eTask, IGalleryServer } from "./e2e.interface.ts";
import { runTasks } from "./e2e-page.util.ts";
import { findFreePort } from "./e2e-server.util.ts";
import { saveFailure } from "./install-check.util.ts";
import {
  createFakeGithub,
  createFakeNpm,
  findShadcnCli,
} from "./install-github.util.ts";
import { startNextServer } from "./next-pages.util.ts";
import {
  MAX_RECIPE_BUILDS,
  RECIPE_BASE_PATH,
  RECIPE_EXTENSION,
  RECIPE_JOINER,
  RECIPES_ROOT_VARIABLE,
} from "./recipe.constant.ts";
import type {
  IRecipe,
  IRecipeBuild,
  IRecipeModule,
  IRecipeRoot,
  IRecipeStep,
  RecipeFramework,
} from "./recipe.interface.ts";
import {
  findScenarioErrors,
  readRecipes,
  readScenarios,
  selectRecipes,
  toBuildLabel,
} from "./recipe.util.ts";
import {
  buildRecipe,
  getOutputDirectory,
  installRecipePackages,
} from "./recipe-project.util.ts";

const FRAMEWORKS: RecipeFramework[] = ["vite", "next"];

async function readStep(recipe: IRecipe): Promise<IRecipeStep> {
  const modulePath = path.resolve(
    recipe.path.replace(RECIPE_EXTENSION, ".e2e.ts"),
  );
  const module: IRecipeModule = await import(pathToFileURL(modulePath).href);
  return { recipe, module };
}

async function toBuilds(
  combinations: IRecipe[][],
  recipeRoot: IRecipeRoot,
  directory: string,
) {
  const builds: IRecipeBuild[] = [];
  for (const recipes of combinations) {
    const steps = await Promise.all(recipes.map(readStep));
    const name = recipes.map((recipe) => recipe.name).join(RECIPE_JOINER);
    const addBuild = (framework: RecipeFramework, basePath = "") => {
      const folder = `${name}-${framework}${basePath.replace("/", "-")}`;
      builds.push({
        name: `${name}${basePath && ` em ${basePath}`}`,
        root: recipeRoot,
        steps,
        framework,
        basePath,
        directory: path.join(directory, folder),
      });
    };
    for (const framework of FRAMEWORKS) {
      if (recipes.some(({ projects }) => !projects[framework])) continue;
      addBuild(framework);
    }
    const [step] = steps;
    if (steps.length === 1 && step?.module.hasBasePath) {
      addBuild("next", RECIPE_BASE_PATH);
    }
  }
  return builds;
}

async function serveVite(directory: string, outDir: string) {
  const port = await findFreePort();
  const server = await preview({
    root: directory,
    configFile: false,
    logLevel: "warn",
    build: { outDir },
    preview: { port, strictPort: true, host: LOCAL_HOST },
  });
  return {
    origin: `http://${LOCAL_HOST}:${port}`,
    close: () => server.close(),
  };
}

function toTasks(
  { name, steps, framework, basePath }: IRecipeBuild,
  origin: string,
  variant: string,
) {
  return steps
    .flatMap(({ module }) => readScenarios(module, framework))
    .map((scenario): IE2eTask => ({
      item: name,
      name: `${scenario.name} (${variant})`,
      origin,
      width: scenario.width || DESKTOP_WIDTH,
      colorScheme: scenario.colorScheme || "light",
      expectedErrors: scenario.expectedErrors,
      run: ({ page }) => scenario.run({ page, basePath }),
    }));
}

// O código da receita é o que roda: o bloco sai do .md, entra em um projeto vazio com os itens daqui
// instalados pela CLI, e passa por build, tsc e Chrome.
export async function checkRecipes(allItems: IRegistryItem[], names: string[]) {
  const { recipes, root: recipeRoot } = await readRecipes();
  const combinations = selectRecipes(recipes, names);
  const [{ meta } = { meta: { version: "" } }] = allItems;
  const keptRoot = process.env[RECIPES_ROOT_VARIABLE];
  let root = keptRoot || "";
  if (keptRoot) {
    await mkdir(root, { recursive: true });
    for (const name of ["github", "bin"]) {
      await rm(path.join(root, name), { recursive: true, force: true });
    }
  } else {
    root = await mkdtemp(path.join(tmpdir(), "ui-registry-"));
  }
  const builds = await toBuilds(combinations, recipeRoot, root);
  const errors = findScenarioErrors(builds);
  const servers: IGalleryServer[] = [];
  try {
    const cli = await findShadcnCli();
    const fakeGithub = await createFakeGithub(root, `v${meta.version}`);
    await installRecipePackages(root);
    const env = { ...fakeGithub, ...(await createFakeNpm(root)) };

    const ready: IRecipeBuild[] = [];
    const queue = [...builds];
    const runQueue = async () => {
      for (let build = queue.shift(); build; build = queue.shift()) {
        const startedAt = performance.now();
        try {
          await buildRecipe(build, { root, cli, env }, allItems);
          ready.push(build);
          const seconds = Math.round((performance.now() - startedAt) / 1000);
          console.log(
            `ok      ${toBuildLabel(build)}: build e tsc, ${seconds} s`,
          );
        } catch (error) {
          errors.push(await saveFailure(toBuildLabel(build), error));
        }
      }
    };
    await Promise.all(Array.from({ length: MAX_RECIPE_BUILDS }, runQueue));

    const tasks: IE2eTask[] = [];
    for (const build of ready) {
      if (build.framework === "next") {
        const server = await startNextServer(build.directory, root);
        servers.push(server);
        tasks.push(...toTasks(build, server.origin, "Next"));
        continue;
      }
      for (const hasCompiler of [false, true]) {
        const outDir = getOutputDirectory(hasCompiler);
        const server = await serveVite(build.directory, outDir);
        servers.push(server);
        const variant = hasCompiler ? "Vite com Compiler" : "Vite";
        tasks.push(...toTasks(build, server.origin, variant));
      }
    }
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const results = await runTasks({ browser, tasks });
      const failures = results.filter(({ error }) => error);
      errors.push(
        ...failures.map(
          ({ item, name, error }) => `${item}: ${name}\n${error}`,
        ),
      );
      console.log(
        `${results.length - failures.length} de ${results.length} cenários no Chrome`,
      );
    } finally {
      await browser.close();
    }
  } finally {
    for (const server of servers) await server.close();
    if (!keptRoot) {
      await rm(root, { recursive: true, force: true, maxRetries: 5 });
    }
  }
  return errors;
}
