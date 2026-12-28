import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";

import type { IRegistry } from "../src/types/registry.interface.ts";
import { readItemSources } from "./item-source.util.ts";
import {
  BUILD_COMMAND,
  ITEM_FILE,
  ITEM_PACKAGE_RANGES,
  PACKAGE_FILE,
  PATHS_FILE,
  README_FILE,
  README_TABLE_PATTERN,
  REGISTRY_DIRECTORY,
  REGISTRY_FILE,
} from "./registry.constant.ts";
import type { GeneratedFiles, IRegistryBuild } from "./registry.interface.ts";
import {
  toJson,
  toPathsConfig,
  toReadme,
  toRegistry,
  toVersionedSource,
  toVersionHeader,
} from "./registry.mapper.ts";
import { README_SCREENS_PATTERN } from "./recipe.constant.ts";
import { toReadmeScreens, toVersionedText } from "./recipe.mapper.ts";
import { findRecipeErrors, readRecipes } from "./recipe.util.ts";
import { findChainErrors, findFrameworkErrors } from "./registry-chain.util.ts";

const readText = async (filePath: string) =>
  (await readFile(filePath, "utf8")).replaceAll("\r\n", "\n");

function findRepeated(values: string[]) {
  return [
    ...new Set(
      values.filter((value, index) => values.indexOf(value) !== index),
    ),
  ];
}

function findStructureErrors({ items }: IRegistry) {
  const errors = [...findChainErrors(items), ...findFrameworkErrors(items)];
  for (const name of findRepeated(items.map((item) => item.name))) {
    errors.push(`${name}: há mais de um item com este nome. Troque um deles.`);
  }

  const files = items.flatMap((item) =>
    item.files.map((file) => ({ name: item.name, ...file })),
  );
  // Dois itens no mesmo destino: instalar um apagaria o arquivo do outro.
  for (const target of findRepeated(files.map((file) => file.target))) {
    const owners = files.filter((file) => file.target === target);
    errors.push(
      `${owners.map(({ name }) => name).join(", ")}: "files" repete ${target}. Troque o nome do arquivo.`,
    );
  }
  for (const { name, path } of files) {
    if (existsSync(path)) continue;
    errors.push(`${name}: "files" lista ${path}, que não existe.`);
  }
  for (const { name, dependencies } of items) {
    for (const spec of dependencies || []) {
      const packageName = spec.replace(/(?<=.)@.*$/, "");
      if (packageName in ITEM_PACKAGE_RANGES) continue;
      errors.push(
        `${name}: em ${REGISTRY_DIRECTORY}/${name}/${ITEM_FILE}, "dependencies" não aceita "${spec}". Use só o nome, sem versão, de um destes: ${Object.keys(ITEM_PACKAGE_RANGES).join(", ")}.`,
      );
    }
  }
  return errors;
}

export async function buildRegistry(): Promise<IRegistryBuild> {
  const { items, errors } = await readItemSources();
  const { version } = JSON.parse(await readText(PACKAGE_FILE));
  const registry = toRegistry(items, version);
  const files: GeneratedFiles = new Map();
  errors.push(...findStructureErrors(registry));

  const readme = await readText(README_FILE);
  if (!README_TABLE_PATTERN.test(readme)) {
    errors.push(`${README_FILE}: faltam os marcadores da tabela de itens.`);
  }
  if (!README_SCREENS_PATTERN.test(readme)) {
    errors.push(`${README_FILE}: faltam os marcadores da tabela de telas.`);
  }
  const { recipes, root } = await readRecipes();
  errors.push(...findRecipeErrors({ recipes, root }, registry));
  if (errors.length > 0) {
    return { sources: items, registry, version, files, errors };
  }

  files.set(REGISTRY_FILE, toJson(registry));
  files.set(PATHS_FILE, toJson(toPathsConfig(registry)));
  files.set(
    README_FILE,
    toReadmeScreens(toReadme(readme, registry, version), recipes, version),
  );
  for (const { path, text } of [root, ...recipes]) {
    files.set(path, toVersionedText(text, version));
  }
  for (const item of registry.items) {
    const header = toVersionHeader(item.name, version);
    for (const { path } of item.files) {
      files.set(path, toVersionedSource(await readText(path), header));
    }
  }
  return { sources: items, registry, version, files, errors };
}

export async function findStaleFiles(files: GeneratedFiles) {
  const stale: string[] = [];
  for (const [filePath, content] of files) {
    if (existsSync(filePath) && (await readText(filePath)) === content)
      continue;
    stale.push(filePath);
  }
  return stale;
}

export async function writeStaleFiles(files: GeneratedFiles) {
  const stale = await findStaleFiles(files);
  for (const filePath of stale) {
    await writeFile(filePath, files.get(filePath) || "");
  }
  return stale;
}

export const toStaleError = (filePath: string) =>
  `${filePath}: difere do que o gerador escreve. Rode ${BUILD_COMMAND}.`;
