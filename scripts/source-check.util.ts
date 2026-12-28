import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { posix } from "node:path";

import type {
  IRegistry,
  IRegistryItem,
} from "../src/types/registry.interface.ts";
import {
  BASE_PACKAGES,
  ITEM_FILE,
  ITEM_PACKAGE_RANGES,
  OFFICIAL_BASE_PACKAGES,
  OFFICIAL_PACKAGE_ITEMS,
  OWN_DEPENDENCY_PREFIX,
  REGISTRY_DIRECTORY,
} from "./registry.constant.ts";
import type { ISourceCheckInput, ISourceFile } from "./registry.interface.ts";
import { toImportPath } from "./registry.mapper.ts";
import { readOwnDependencies, toItemChain } from "./registry-chain.util.ts";
import {
  ALIAS_PREFIX,
  CLIENT_CODE_PATTERN,
  CLIENT_DIRECTIVE,
  DEV_FILE_PATTERN,
  FORBIDDEN_PATTERNS,
  PACKAGE_NAME_PATTERN,
  PURE_FILE_PATTERN,
  RELATIVE_PREFIX,
  UI_PREFIX,
} from "./source-check.constant.ts";
import { parseSource } from "./source-parse.util.ts";

export async function readSourceFiles(name: string): Promise<ISourceFile[]> {
  const directory = `${REGISTRY_DIRECTORY}/${name}`;
  const fileNames = (await readdir(directory)).filter((fileName) =>
    /\.tsx?$/.test(fileName),
  );
  return Promise.all(
    fileNames.map(async (fileName) => {
      const path = `${directory}/${fileName}`;
      const content = await readFile(path, "utf8");
      return { path, fileName, ...parseSource(fileName, content) };
    }),
  );
}

function findForbiddenErrors(name: string, { path, code }: ISourceFile) {
  return code
    .split("\n")
    .flatMap((line, index) =>
      FORBIDDEN_PATTERNS.filter(({ pattern }) => pattern.test(line)).map(
        ({ message }) => `${name}: ${path}:${index + 1}: ${message}`,
      ),
    );
}

function findLivePropErrors(
  { item, allowedLiveProps }: ISourceCheckInput,
  sources: ISourceFile[],
) {
  const errors: string[] = [];
  const used = new Set<string>();
  for (const { path, liveProps } of sources) {
    for (const { key, line } of liveProps) {
      used.add(key);
      if (key in allowedLiveProps) continue;
      errors.push(
        `${item.name}: ${path}:${line}: ${key} recebe form, table, row ou virtualizer, e o filho congela com o React Compiler. Passe \`control\` ou o dado pronto. Se o filho assina o estado (\`useWatch\`, \`table.Subscribe\`), diga em "liveProps", no ${ITEM_FILE}: { "${key}": "o motivo" }.`,
      );
    }
  }
  for (const key of Object.keys(allowedLiveProps)) {
    if (used.has(key)) continue;
    errors.push(
      `${item.name}: ${ITEM_FILE}: "liveProps" libera ${key}, e o item não usa. Tire.`,
    );
  }
  return errors;
}

async function findExtraFileErrors(item: IRegistryItem) {
  const directory = `${REGISTRY_DIRECTORY}/${item.name}`;
  const entries = await readdir(directory, { withFileTypes: true });
  return entries
    .filter(
      (entry) =>
        entry.isDirectory() ||
        (entry.name !== ITEM_FILE && !/\.tsx?$/.test(entry.name)),
    )
    .map(
      ({ name }) =>
        `${item.name}: ${directory}/${name}: não seria instalado. O item é uma pasta só, com arquivos .ts e .tsx: mova o conteúdo ou apague.`,
    );
}

function findDirectiveErrors(name: string, { path, code }: ISourceFile) {
  const hasDirective = code.startsWith(CLIENT_DIRECTIVE);
  const isClientCode = CLIENT_CODE_PATTERN.test(code);
  if (isClientCode && !hasDirective) {
    return [
      `${name}: ${path}: usa hook, contexto ou evento. Comece o arquivo com ${CLIENT_DIRECTIVE}`,
    ];
  }
  if (!isClientCode && hasDirective && path.endsWith(".ts")) {
    return [
      `${name}: ${path}: não usa hook nem evento, e o servidor pode precisar dele. Tire o ${CLIENT_DIRECTIVE}`,
    ];
  }
  return [];
}

function findPackageError(packageName: string, chain: IRegistryItem[]) {
  if (BASE_PACKAGES.includes(packageName)) return "";
  const officialItems = chain
    .flatMap((entry) => entry.registryDependencies || [])
    .filter((dependency) => !dependency.includes("/"));

  if (OFFICIAL_BASE_PACKAGES.includes(packageName)) {
    if (officialItems.length > 0) return "";
    return `importa "${packageName}", que só chega com um componente oficial. Ponha em registryDependencies um que o item use.`;
  }
  const provider = OFFICIAL_PACKAGE_ITEMS[packageName];
  if (provider) {
    if (officialItems.includes(provider)) return "";
    return `importa "${packageName}". Ponha "${provider}" em registryDependencies, e não o pacote em dependencies.`;
  }
  const [item] = chain;
  const isDeclared = item?.dependencies?.some(
    (spec) => spec === packageName || spec.startsWith(`${packageName}@`),
  );
  if (isDeclared) return "";
  if (packageName in ITEM_PACKAGE_RANGES) {
    return `importa "${packageName}". Ponha "${packageName}" em dependencies.`;
  }
  return `importa "${packageName}", que nenhum item pode usar. Pacotes aceitos: ${Object.keys(ITEM_PACKAGE_RANGES).join(", ")}.`;
}

function findImportErrors(
  item: IRegistryItem,
  sources: ISourceFile[],
  { items }: IRegistry,
) {
  const errors: string[] = [];
  const chain = toItemChain(item, items);
  const ownDependencies = readOwnDependencies(item);
  const officialItems = (item.registryDependencies || []).filter(
    (dependency) => !dependency.includes("/"),
  );
  const targets = new Map(
    item.files.map(({ path, target }) => [path, target] as const),
  );
  const used = new Set<string>();

  for (const { path, imports } of sources) {
    const report = (message: string) =>
      errors.push(`${item.name}: ${path}: ${message}`);
    for (const specifier of imports) {
      if (specifier.startsWith(RELATIVE_PREFIX)) {
        const module = specifier.slice(RELATIVE_PREFIX.length);
        const imported = sources.find(
          ({ fileName }) => fileName.replace(/\.tsx?$/, "") === module,
        );
        if (!imported) {
          report(
            `importa "${specifier}", que não está em "files" no ${ITEM_FILE}: não seria instalado.`,
          );
          continue;
        }
        const target = targets.get(imported.path) || "";
        if (posix.dirname(target) !== posix.dirname(targets.get(path) || "")) {
          report(
            `importa "${specifier}", que é instalado em outra pasta. Use "${toImportPath(target)}".`,
          );
        }
        continue;
      }
      if (specifier.startsWith(UI_PREFIX)) {
        const component = specifier.slice(UI_PREFIX.length);
        used.add(component);
        if (!officialItems.includes(component)) {
          report(
            `importa "${specifier}". Ponha "${component}" em registryDependencies.`,
          );
        }
        continue;
      }
      if (specifier.startsWith(ALIAS_PREFIX)) {
        const owner = items.find(({ files }) =>
          files.some(({ target }) => toImportPath(target) === specifier),
        );
        if (!owner) {
          report(
            `importa "${specifier}", que nenhum item instala. Use um item, um componente de ui/ ou um arquivo da pasta.`,
          );
          continue;
        }
        used.add(owner.name);
        if (owner !== item && !ownDependencies.includes(owner.name)) {
          report(
            `importa "${specifier}". Ponha "${OWN_DEPENDENCY_PREFIX}${owner.name}" em registryDependencies.`,
          );
        }
        continue;
      }
      const [packageName = specifier] =
        PACKAGE_NAME_PATTERN.exec(specifier) || [];
      used.add(packageName);
      used.add(OFFICIAL_PACKAGE_ITEMS[packageName] || packageName);
      const packageError = findPackageError(packageName, chain);
      if (packageError) report(packageError);
    }
  }

  const declared = [
    ...ownDependencies,
    ...officialItems,
    ...(item.dependencies || []).map((spec) => spec.replace(/(?<=.)@.*$/, "")),
  ];
  for (const dependency of declared) {
    if (used.has(dependency)) continue;
    errors.push(
      `${item.name}: ${REGISTRY_DIRECTORY}/${item.name}/${ITEM_FILE}: declara "${dependency}", e nenhum arquivo do item usa. Tire.`,
    );
  }
  return errors;
}

function findFolderErrors(item: IRegistryItem, sources: ISourceFile[]) {
  const errors: string[] = [];
  const directory = `${REGISTRY_DIRECTORY}/${item.name}`;
  const demoPath = `${directory}/${item.name}.demo.tsx`;
  const demo = sources.find(({ path }) => path === demoPath);
  if (!demo?.code.includes("export function Demo()")) {
    errors.push(
      `${item.name}: ${demoPath}: falta a demo, com \`export function Demo()\`.`,
    );
  }
  if (!existsSync(`${directory}/${item.name}.e2e.ts`)) {
    errors.push(
      `${item.name}: falta o roteiro de navegador ${directory}/${item.name}.e2e.ts.`,
    );
  }

  const installedPaths = item.files.map(({ path }) => path);
  const needsTest =
    item.type === "registry:lib" ||
    installedPaths.some((path) => PURE_FILE_PATTERN.test(path));
  if (needsTest && !existsSync(`${directory}/${item.name}.test.ts`)) {
    errors.push(
      `${item.name}: tem função pura e falta o teste ${directory}/${item.name}.test.ts.`,
    );
  }
  for (const { path } of sources) {
    if (installedPaths.includes(path) || DEV_FILE_PATTERN.test(path)) continue;
    errors.push(
      `${item.name}: ${path}: não está em "files" no ${ITEM_FILE}. Ponha lá ou apague.`,
    );
  }
  return errors;
}

export async function findSourceErrors(input: ISourceCheckInput) {
  const { item, registry } = input;
  const sources = await readSourceFiles(item.name);
  const installedPaths = item.files.map(({ path }) => path);
  const installed = sources.filter(({ path }) => installedPaths.includes(path));
  return [
    ...(await findExtraFileErrors(item)),
    ...findFolderErrors(item, sources),
    ...findImportErrors(item, installed, registry),
    ...findLivePropErrors(input, sources),
    ...installed.flatMap((source) => findDirectiveErrors(item.name, source)),
    ...sources.flatMap((source) => findForbiddenErrors(item.name, source)),
  ];
}
