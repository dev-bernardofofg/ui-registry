import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { runCommand } from "./command.util.ts";
import { toFullChain } from "./install-check.util.ts";
import {
  addItems,
  checkDeclaredPackages,
  checkInstalledFiles,
  checkTypes,
  createEmptyProject,
} from "./install-project.util.ts";
import {
  BASE_PATH_VARIABLE,
  COMPILER_ON,
  COMPILER_VARIABLE,
  GUARD_ROUTE_FILE,
  RECIPE_INDEX_HTML,
  RECIPE_PROJECT_PACKAGES,
  RECIPE_VITE_CONFIG,
  ROUTE_FILE_PATTERN,
  ROUTE_ID_PATTERN,
  ROUTER_PACKAGES,
} from "./recipe.constant.ts";
import type {
  IRecipeBuild,
  IRecipeStep,
  IRecipeWorkspace,
  RecipeFiles,
  RecipeFramework,
} from "./recipe.interface.ts";
import { PACKAGE_FILE } from "./registry.constant.ts";
import type { IPackageJson } from "./registry.interface.ts";

// Um node_modules para todas as receitas: cada projeto procura nas pastas de cima.
export async function installRecipePackages(root: string) {
  const { dependencies, devDependencies }: IPackageJson = JSON.parse(
    await readFile(PACKAGE_FILE, "utf8"),
  );
  const content = JSON.stringify({
    name: "ui-registry-recipes",
    private: true,
    dependencies: {
      ...dependencies,
      ...devDependencies,
      ...RECIPE_PROJECT_PACKAGES,
    },
  });
  const packagePath = path.join(root, PACKAGE_FILE);
  // O arquivo de trava só existe depois de um npm install inteiro.
  const isInstalled = existsSync(path.join(root, "package-lock.json"));
  if (isInstalled && (await readFile(packagePath, "utf8")) === content) return;
  await writeFile(packagePath, content);
  await runCommand("npm install --prefer-offline --no-audit --no-fund", {
    cwd: root,
  });
}

async function writeProjectFiles(
  directory: string,
  files: Iterable<[string, string]>,
) {
  for (const [filePath, content] of files) {
    const target = path.join(directory, filePath);
    if (existsSync(target)) {
      throw new Error(`${filePath}: a receita apagaria um arquivo instalado.`);
    }
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
  }
}

// O que a raiz manda fazer: arquivo que já existe fica. Só a receita que diz trocar um deles o troca, e
// só se ele ainda é o da raiz.
async function writeRecipeFiles(
  directory: string,
  rootFiles: RecipeFiles,
  files: RecipeFiles,
) {
  const isMissing = ([filePath]: [string, string]) =>
    !existsSync(path.join(directory, filePath));
  await writeProjectFiles(directory, [...rootFiles].filter(isMissing));
  for (const [filePath, content] of files) {
    const target = path.join(directory, filePath);
    const rootContent = rootFiles.get(filePath);
    if (rootContent && (await readFile(target, "utf8")) === rootContent) {
      await writeFile(target, content);
      continue;
    }
    await writeProjectFiles(directory, [[filePath, content]]);
  }
}

// Com o login no projeto, as rotas das outras receitas vão para a pasta que ele fecha.
async function moveClosedRoutes(
  directory: string,
  steps: IRecipeStep[],
  framework: RecipeFramework,
) {
  if (!existsSync(path.join(directory, GUARD_ROUTE_FILE))) return;
  for (const { recipe } of steps) {
    const files = recipe.projects[framework]?.files;
    if (!files || files.has(GUARD_ROUTE_FILE)) continue;
    for (const [filePath, content] of files) {
      if (!ROUTE_FILE_PATTERN.test(filePath)) continue;
      const source = path.join(directory, filePath);
      const target = path.join(
        directory,
        filePath.replace(ROUTE_FILE_PATTERN, "src/routes/_app/"),
      );
      await rename(source, target);
      await writeFile(
        target,
        content.replace(ROUTE_ID_PATTERN, 'createFileRoute("/_app/'),
      );
    }
  }
}

const toViteFiles = (): [string, string][] => [
  ["index.html", RECIPE_INDEX_HTML],
  ["vite.config.ts", RECIPE_VITE_CONFIG],
  ["src/vite-env.d.ts", '/// <reference types="vite/client" />\n'],
];

const toNextFiles = (root: string, basePath: string): [string, string][] => [
  [
    "postcss.config.mjs",
    'export default { plugins: { "@tailwindcss/postcss": {} } };\n',
  ],
  // O tsc roda à parte: o do Next exige uma versão que o projeto pode não ter.
  [
    "next.config.mjs",
    `export default {
  basePath: ${JSON.stringify(basePath)},
  typescript: { ignoreBuildErrors: true },
  turbopack: { root: ${JSON.stringify(root)} },
};
`,
  ],
  [
    "src/app/icon.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" />',
  ],
];

// O tema escuro do shadcn é uma classe. A receita não traz tema: aqui ele segue o do sistema.
const DARK_THEME_STYLE = `
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
  }
}
`;

export const getOutputDirectory = (hasCompiler: boolean) =>
  hasCompiler ? "dist-compiler" : "dist";

export async function buildRecipe(
  { root: recipeRoot, steps, framework, basePath, directory }: IRecipeBuild,
  workspace: IRecipeWorkspace,
  allItems: IRegistryItem[],
) {
  const { root } = workspace;
  await rm(directory, { recursive: true, force: true, maxRetries: 5 });
  await createEmptyProject(directory);
  // O roteador já é do projeto: a receita não o instala.
  const packagePath = path.join(directory, PACKAGE_FILE);
  const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
  packageJson.dependencies[ROUTER_PACKAGES[framework]] = "*";
  await writeFile(packagePath, JSON.stringify(packageJson));
  if (framework === "next") {
    const componentsPath = path.join(directory, "components.json");
    const components = JSON.parse(await readFile(componentsPath, "utf8"));
    components.rsc = true;
    await writeFile(componentsPath, JSON.stringify(components));
    // É ele que declara o import de CSS. O Next o escreve no build.
    const tsconfigPath = path.join(directory, "tsconfig.json");
    const tsconfig = JSON.parse(await readFile(tsconfigPath, "utf8"));
    tsconfig.include.push("next-env.d.ts");
    await writeFile(tsconfigPath, JSON.stringify(tsconfig));
  }
  const rootProject = recipeRoot.projects[framework];
  for (const { recipe, module } of steps) {
    const project = recipe.projects[framework];
    if (!project) throw new Error(`${recipe.name}: sem parte ${framework}.`);
    const names = [...rootProject.items, ...project.items];
    const items = allItems.filter(({ name }) => names.includes(name));
    await addItems({ directory, items }, workspace);
    for (const command of project.installCommands) {
      await runCommand(command, { cwd: directory, env: workspace.env });
    }
    await checkInstalledFiles(directory, toFullChain(items, allItems));
    await writeRecipeFiles(directory, rootProject.files, project.files);
    await writeProjectFiles(
      directory,
      Object.entries(module.fixtures?.[framework] || {}),
    );
  }
  await moveClosedRoutes(directory, steps, framework);
  const cssPath = path.join(directory, "src/index.css");
  await writeFile(
    cssPath,
    `${await readFile(cssPath, "utf8")}${DARK_THEME_STYLE}`,
  );
  await checkDeclaredPackages(directory);

  const run = (command: string, env = {}) =>
    runCommand(`"${process.execPath}" "${root}/node_modules/${command}`, {
      cwd: directory,
      env: { NODE_ENV: "production", ...env },
    });
  if (framework === "next") {
    await writeProjectFiles(directory, toNextFiles(root, basePath));
    await run('next/dist/bin/next" build', { [BASE_PATH_VARIABLE]: basePath });
  } else {
    await writeProjectFiles(directory, toViteFiles());
    await run(`vite/bin/vite.js" build --outDir ${getOutputDirectory(false)}`);
    await run(`vite/bin/vite.js" build --outDir ${getOutputDirectory(true)}`, {
      [COMPILER_VARIABLE]: COMPILER_ON,
    });
  }
  // Depois do build: é ele que escreve a árvore de rotas e o next-env.d.ts.
  await checkTypes(directory, root);
}
